//! Leitura de uma pasta da biblioteca, feita aqui em vez de no WebView. Pelo WebView, cada
//! subpasta e cada arquivo custavam uma chamada ao Tauri; numa pasta de projetos no Windows
//! isso chegava a milhares de chamadas e a biblioteca demorava minutos para aparecer.

use crate::registro::{atributos, registrar, so_na_nuvem};
use serde::Serialize;
use std::fs;
use std::io;
use std::path::Path;
use std::time::{Duration, Instant, UNIX_EPOCH};

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ArquivoLido {
    pub caminho: String,
    /// Data de modificação em ms desde 1970.
    pub modificado_em: f64,
    pub fonte: String,
    /// O `.mochi/<nome>.json` ao lado do arquivo, quando existe.
    pub anotacoes: Option<String>,
}

/// Arquivo que levou mais que isso pra ler entra no log.
const LENTO: Duration = Duration::from_millis(200);
/// Enquanto a leitura não termina, uma linha de progresso a cada intervalo.
const PROGRESSO: Duration = Duration::from_secs(2);
/// De quanto em quanto tempo a tela recebe a contagem de arquivos lidos.
const PROGRESSO_NA_TELA: Duration = Duration::from_millis(150);
/// Quantos erros e arquivos lentos o resumo lista, pra o log não explodir.
const MAXIMO_NO_LOG: usize = 20;

/// O que a leitura encontrou, pro log e pra tela.
struct Leitura<'a> {
    inicio: Instant,
    ultimo_aviso: Instant,
    ultimo_na_tela: Instant,
    /// Recebe quantos Markdown já foram lidos, pra tela mostrar que a pasta está andando.
    progredir: &'a mut dyn FnMut(usize),
    pastas: usize,
    puladas: usize,
    arquivos: usize,
    bytes: usize,
    na_nuvem: usize,
    erros: Vec<String>,
    lentos: Vec<String>,
}

impl Leitura<'_> {
    fn erro(&mut self, caminho: &Path, e: &dyn std::fmt::Display) {
        if self.erros.len() < MAXIMO_NO_LOG {
            self.erros.push(format!("{}: {e}", caminho.display()));
        }
    }

    fn talvez_avisar(&mut self, atual: &Path) {
        if self.ultimo_na_tela.elapsed() >= PROGRESSO_NA_TELA {
            self.ultimo_na_tela = Instant::now();
            (self.progredir)(self.arquivos);
        }
        if self.ultimo_aviso.elapsed() >= PROGRESSO {
            self.ultimo_aviso = Instant::now();
            registrar(
                "rust",
                &format!(
                    "ler_pasta ainda lendo ({:.1}s): {} pastas, {} arquivos, agora em {}",
                    self.inicio.elapsed().as_secs_f64(),
                    self.pastas,
                    self.arquivos,
                    atual.display()
                ),
            );
        }
    }
}

/// Só a pasta de cima propaga erro (pra biblioteca avisar que ela sumiu). Subpasta ou arquivo
/// que não dá pra ler é pulado.
pub fn ler(pasta: &Path, progredir: &mut dyn FnMut(usize)) -> io::Result<Vec<ArquivoLido>> {
    registrar("rust", &format!("ler_pasta início: {}", pasta.display()));
    let mut leitura = Leitura {
        inicio: Instant::now(),
        ultimo_aviso: Instant::now(),
        ultimo_na_tela: Instant::now(),
        progredir,
        pastas: 0,
        puladas: 0,
        arquivos: 0,
        bytes: 0,
        na_nuvem: 0,
        erros: Vec::new(),
        lentos: Vec::new(),
    };
    let mut lidos = Vec::new();
    if let Err(e) = percorrer(pasta, &mut lidos, &mut leitura, true) {
        registrar("rust", &format!("ler_pasta ERRO na pasta {}: {e} ({:?})", pasta.display(), e.kind()));
        return Err(e);
    }
    registrar(
        "rust",
        &format!(
            "ler_pasta fim: {} em {} ms. {} pastas lidas, {} puladas (ocultas/node_modules), {} markdown, {} KB, {} só na nuvem, {} erros",
            pasta.display(),
            leitura.inicio.elapsed().as_millis(),
            leitura.pastas,
            leitura.puladas,
            leitura.arquivos,
            leitura.bytes / 1024,
            leitura.na_nuvem,
            leitura.erros.len()
        ),
    );
    for erro in &leitura.erros {
        registrar("rust", &format!("ler_pasta   erro: {erro}"));
    }
    for lento in &leitura.lentos {
        registrar("rust", &format!("ler_pasta   lento: {lento}"));
    }
    Ok(lidos)
}

fn percorrer(pasta: &Path, lidos: &mut Vec<ArquivoLido>, leitura: &mut Leitura, raiz: bool) -> io::Result<()> {
    let entradas = match fs::read_dir(pasta) {
        Ok(entradas) => entradas,
        Err(e) if raiz => return Err(e),
        Err(e) => {
            leitura.erro(pasta, &e);
            return Ok(());
        }
    };
    leitura.pastas += 1;
    for entrada in entradas {
        let entrada = match entrada {
            Ok(entrada) => entrada,
            Err(e) => {
                leitura.erro(pasta, &e);
                continue;
            }
        };
        leitura.talvez_avisar(&entrada.path());
        let nome = entrada.file_name().to_string_lossy().into_owned();
        let Ok(tipo) = entrada.file_type() else { continue };
        let caminho = entrada.path();
        // `file_type` não segue links: link de pasta fica de fora, pra não entrar em ciclo.
        if tipo.is_dir() {
            if pasta_ignorada(&nome) {
                leitura.puladas += 1;
            } else {
                percorrer(&caminho, lidos, leitura, false)?;
            }
        } else if eh_markdown(&nome) {
            if let Some(lido) = ler_arquivo(&caminho, &nome, leitura) {
                lidos.push(lido);
            }
        }
    }
    Ok(())
}

fn ler_arquivo(caminho: &Path, nome: &str, leitura: &mut Leitura) -> Option<ArquivoLido> {
    let inicio = Instant::now();
    // `symlink_metadata` não abre o arquivo: olhar os atributos não dispara o download do OneDrive.
    let sem_seguir = fs::symlink_metadata(caminho).ok();
    let na_nuvem = sem_seguir.as_ref().is_some_and(so_na_nuvem);
    if na_nuvem {
        leitura.na_nuvem += 1;
    }
    let info = match fs::metadata(caminho) {
        Ok(info) if info.is_file() => info,
        Ok(_) => return None,
        Err(e) => {
            leitura.erro(caminho, &e);
            return None;
        }
    };
    let bytes = match fs::read(caminho) {
        Ok(bytes) => bytes,
        Err(e) => {
            leitura.erro(caminho, &e);
            return None;
        }
    };
    leitura.arquivos += 1;
    leitura.bytes += bytes.len();
    let modificado_em = info
        .modified()
        .ok()
        .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
        .map_or(0.0, |d| d.as_millis() as f64);
    let anotacoes = caminho
        .parent()
        .map(|p| p.join(".mochi").join(format!("{nome}.json")))
        .and_then(|p| fs::read_to_string(p).ok());
    let demorou = inicio.elapsed();
    if demorou >= LENTO && leitura.lentos.len() < MAXIMO_NO_LOG {
        let atributos = sem_seguir.as_ref().map(atributos).unwrap_or_default();
        leitura.lentos.push(format!("{} ({} ms, {} KB) {atributos}", caminho.display(), demorou.as_millis(), bytes.len() / 1024));
    }
    Some(ArquivoLido {
        caminho: caminho.to_string_lossy().into_owned(),
        modificado_em,
        fonte: String::from_utf8_lossy(&bytes).into_owned(),
        anotacoes,
    })
}

/// Mesma regra de `pastaIgnorada` em `src/nucleo/caminhos.ts`: ocultas e `node_modules`.
fn pasta_ignorada(nome: &str) -> bool {
    nome.starts_with('.') || nome == "node_modules"
}

/// Mesma regra de `ehMarkdown` em `src/nucleo/caminhos.ts`.
fn eh_markdown(nome: &str) -> bool {
    let minusculo = nome.to_lowercase();
    minusculo.ends_with(".md") || minusculo.ends_with(".markdown")
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn le_markdown_com_anotacoes_e_pula_pastas_ignoradas() {
        let raiz = std::env::temp_dir().join(format!("mochi-teste-{}", std::process::id()));
        let _ = fs::remove_dir_all(&raiz);
        fs::create_dir_all(raiz.join("docs/.mochi")).unwrap();
        fs::create_dir_all(raiz.join("node_modules/pacote")).unwrap();
        fs::create_dir_all(raiz.join(".git")).unwrap();
        fs::write(raiz.join("leia-me.md"), "# Leia-me").unwrap();
        fs::write(raiz.join("docs/guia.MARKDOWN"), "# Guia").unwrap();
        fs::write(raiz.join("docs/.mochi/guia.MARKDOWN.json"), "{}").unwrap();
        fs::write(raiz.join("docs/notas.txt"), "x").unwrap();
        fs::write(raiz.join("node_modules/pacote/README.md"), "x").unwrap();
        fs::write(raiz.join(".git/x.md"), "x").unwrap();

        let mut lidos = ler(&raiz, &mut |_| {}).unwrap();
        lidos.sort_by(|a, b| a.caminho.cmp(&b.caminho));
        let nomes: Vec<_> = lidos
            .iter()
            .map(|l| Path::new(&l.caminho).strip_prefix(&raiz).unwrap().to_string_lossy().replace('\\', "/"))
            .collect();
        assert_eq!(nomes, ["docs/guia.MARKDOWN", "leia-me.md"]);
        assert_eq!(lidos[0].anotacoes.as_deref(), Some("{}"));
        assert_eq!(lidos[1].fonte, "# Leia-me");
        assert!(lidos[1].anotacoes.is_none());
        assert!(lidos[1].modificado_em > 0.0);

        assert!(ler(&raiz.join("nao-existe"), &mut |_| {}).is_err());
        fs::remove_dir_all(&raiz).unwrap();
    }
}
