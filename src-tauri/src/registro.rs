//! Log de diagnóstico em `<pasta de config>/mochi/mochi.log` (no Windows,
//! `%APPDATA%\mochi\mochi.log`). Serve pra entender problemas em máquinas que não dá pra
//! testar daqui: quem usa manda o arquivo. Guarda caminhos de arquivos, nunca o conteúdo.

use std::fs::{self, File, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

static ARQUIVO: Mutex<Option<File>> = Mutex::new(None);

/// Passou disso, o log da sessão anterior vira `mochi.log.1` e começa outro.
const LIMITE: u64 = 2 * 1024 * 1024;

/// Abre o log na pasta dada. Devolve o caminho do arquivo, ou `None` se não deu pra abrir.
pub fn iniciar(pasta: &Path) -> Option<PathBuf> {
    fs::create_dir_all(pasta).ok()?;
    let caminho = pasta.join("mochi.log");
    if fs::metadata(&caminho).is_ok_and(|m| m.len() > LIMITE) {
        let _ = fs::rename(&caminho, pasta.join("mochi.log.1"));
    }
    let arquivo = OpenOptions::new().create(true).append(true).open(&caminho).ok()?;
    *ARQUIVO.lock().unwrap_or_else(|e| e.into_inner()) = Some(arquivo);
    Some(caminho)
}

/// Uma linha com data, hora e origem (`rust` ou `app`). Também vai pro terminal.
pub fn registrar(origem: &str, mensagem: &str) {
    let agora = chrono::Local::now().format("%Y-%m-%d %H:%M:%S%.3f");
    let linha = format!("{agora} [{origem}] {mensagem}\n");
    eprint!("{linha}");
    if let Some(arquivo) = ARQUIVO.lock().unwrap_or_else(|e| e.into_inner()).as_mut() {
        let _ = arquivo.write_all(linha.as_bytes());
    }
}

/// Atributos que dizem se o arquivo está só na nuvem (OneDrive "disponível online"). Ler um
/// arquivo assim faz o Windows baixá-lo na hora.
#[cfg(windows)]
pub fn atributos(info: &fs::Metadata) -> String {
    use std::os::windows::fs::MetadataExt;
    const OFFLINE: u32 = 0x1000;
    const RECALL_ON_OPEN: u32 = 0x4_0000;
    const PINNED: u32 = 0x8_0000;
    const UNPINNED: u32 = 0x10_0000;
    const RECALL_ON_DATA_ACCESS: u32 = 0x40_0000;
    const REPARSE: u32 = 0x400;
    let a = info.file_attributes();
    let nomes: Vec<&str> = [
        (RECALL_ON_DATA_ACCESS, "so-na-nuvem"),
        (RECALL_ON_OPEN, "recall-on-open"),
        (OFFLINE, "offline"),
        (PINNED, "sempre-no-disco"),
        (UNPINNED, "liberar-espaco"),
        (REPARSE, "reparse-point"),
    ]
    .into_iter()
    .filter(|(bit, _)| a & bit != 0)
    .map(|(_, nome)| nome)
    .collect();
    format!("0x{a:x} {}", nomes.join(","))
}

#[cfg(not(windows))]
pub fn atributos(_: &fs::Metadata) -> String {
    String::new()
}

/// O arquivo está só na nuvem e vai ser baixado ao ler?
#[cfg(windows)]
pub fn so_na_nuvem(info: &fs::Metadata) -> bool {
    use std::os::windows::fs::MetadataExt;
    info.file_attributes() & (0x40_0000 | 0x4_0000 | 0x1000) != 0
}

#[cfg(not(windows))]
pub fn so_na_nuvem(_: &fs::Metadata) -> bool {
    false
}
