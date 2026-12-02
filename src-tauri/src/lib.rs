/// Caminho do arquivo `.md` recebido na linha de comando (duplo clique ou "Abrir com...").
/// Devolve `None` quando o app foi aberto sem arquivo.
#[tauri::command]
fn arquivo_inicial() -> Option<String> {
    std::env::args()
        .skip(1)
        .find(|arg| {
            let minusculo = arg.to_lowercase();
            minusculo.ends_with(".md") || minusculo.ends_with(".markdown")
        })
        .and_then(|arg| std::fs::canonicalize(&arg).ok())
        .map(|caminho| caminho.to_string_lossy().into_owned())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![arquivo_inicial])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o Mochi");
}
