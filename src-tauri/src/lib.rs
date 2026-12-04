mod pasta;
mod registro;

use registro::registrar as log;
use tauri::Manager;

/// Caminho do arquivo `.md` recebido na linha de comando (duplo clique ou "Abrir com...").
/// Devolve `None` quando o app foi aberto sem arquivo.
#[tauri::command]
fn arquivo_inicial() -> Option<String> {
    let arquivo = std::env::args()
        .skip(1)
        .find(|arg| {
            let minusculo = arg.to_lowercase();
            minusculo.ends_with(".md") || minusculo.ends_with(".markdown")
        })
        .and_then(|arg| match std::fs::canonicalize(&arg) {
            Ok(caminho) => Some(caminho),
            Err(e) => {
                log("rust", &format!("arquivo_inicial: não deu pra resolver {arg}: {e}"));
                None
            }
        })
        .map(|caminho| sem_prefixo_estendido(&caminho.to_string_lossy()));
    log("rust", &format!("arquivo_inicial: {arquivo:?}"));
    arquivo
}

/// No Windows, `canonicalize` devolve `\\?\C:\dev\a.md`. O resto do app espera `C:\dev\a.md`.
fn sem_prefixo_estendido(caminho: &str) -> String {
    if let Some(resto) = caminho.strip_prefix(r"\\?\UNC\") {
        format!(r"\\{resto}")
    } else if let Some(resto) = caminho.strip_prefix(r"\\?\") {
        resto.to_string()
    } else {
        caminho.to_string()
    }
}

/// Todos os Markdown da pasta, com o texto e as anotações, numa chamada só. Roda fora da
/// thread principal: uma pasta grande não trava a janela. Enquanto lê, manda por `progresso`
/// quantos arquivos já leu.
#[tauri::command]
async fn ler_pasta(pasta: String, progresso: tauri::ipc::Channel<usize>) -> Result<Vec<pasta::ArquivoLido>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        pasta::ler(std::path::Path::new(&pasta), &mut |lidos| {
            let _ = progresso.send(lidos);
        })
    })
        .await
        .map_err(|e| e.to_string())?
        .map_err(|e| e.to_string())
}

/// Linha do log vinda do front.
#[tauri::command]
fn registrar(mensagem: String) {
    log("app", &mensagem);
}

/// Põe no log o tamanho e os atributos do arquivo, sem abri-lo (pra saber se é do OneDrive e
/// está só na nuvem).
#[tauri::command]
fn registrar_arquivo(caminho: String) {
    let texto = match std::fs::symlink_metadata(&caminho) {
        Ok(info) => format!("{} KB, atributos {}", info.len() / 1024, registro::atributos(&info)),
        Err(e) => format!("sem metadados: {e}"),
    };
    log("rust", &format!("arquivo {caminho}: {texto}"));
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let pasta = app.path().config_dir().map(|p| p.join("mochi"));
            let arquivo = pasta.as_ref().ok().and_then(|p| registro::iniciar(p));
            log("rust", "======== Mochi iniciou ========");
            log(
                "rust",
                &format!(
                    "versão {} | {} {} | WebView {}",
                    app.package_info().version,
                    std::env::consts::OS,
                    std::env::consts::ARCH,
                    tauri::webview_version().unwrap_or_else(|e| format!("desconhecido ({e})")),
                ),
            );
            log("rust", &format!("log em {arquivo:?} | config em {pasta:?}"));
            log("rust", &format!("executável {:?} | argumentos {:?}", std::env::current_exe().ok(), std::env::args().collect::<Vec<_>>()));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![arquivo_inicial, ler_pasta, registrar, registrar_arquivo])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o Mochi");
}
