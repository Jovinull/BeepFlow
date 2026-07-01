use lofty::prelude::*;
use lofty::probe::Probe;
use serde::Serialize;
use std::path::Path;
use walkdir::WalkDir;

const UNKNOWN_TAG: &str = "Desconhecido";

#[derive(Debug, Clone, Serialize)]
struct Song {
    file_path: String,
    title: String,
    artist: String,
    album: String,
}

fn read_song_metadata(path: &Path) -> Song {
    let tagged_file = Probe::open(path)
        .and_then(|probe| probe.read())
        .ok();

    let tag = tagged_file
        .as_ref()
        .and_then(|file| file.primary_tag().or_else(|| file.first_tag()));

    Song {
        file_path: path.to_string_lossy().into_owned(),
        title: tag
            .and_then(|tag| tag.title())
            .map(|value| value.into_owned())
            .unwrap_or_else(|| UNKNOWN_TAG.to_string()),
        artist: tag
            .and_then(|tag| tag.artist())
            .map(|value| value.into_owned())
            .unwrap_or_else(|| UNKNOWN_TAG.to_string()),
        album: tag
            .and_then(|tag| tag.album())
            .map(|value| value.into_owned())
            .unwrap_or_else(|| UNKNOWN_TAG.to_string()),
    }
}

fn is_mp3(entry: &walkdir::DirEntry) -> bool {
    entry.file_type().is_file()
        && entry
            .path()
            .extension()
            .and_then(|ext| ext.to_str())
            .is_some_and(|ext| ext.eq_ignore_ascii_case("mp3"))
}

/// Varre recursivamente `path` e extrai os metadados de todo arquivo .mp3 encontrado.
/// Não carrega o áudio em memória, apenas as tags. Arquivos sem tag ou corrompidos
/// caem no fallback "Desconhecido" em vez de abortar a varredura inteira.
#[tauri::command]
fn scan_directory(path: String) -> Vec<Song> {
    WalkDir::new(&path)
        .into_iter()
        .filter_map(|entry| entry.ok())
        .filter(is_mp3)
        .map(|entry| read_song_metadata(entry.path()))
        .collect()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![scan_directory])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
