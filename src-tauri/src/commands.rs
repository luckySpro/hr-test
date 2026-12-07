//! Commands the web UI calls through `window.__TAURI__.core.invoke`.

use std::path::PathBuf;

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::error::AppError;
use crate::update::{self, UpdateStatus};

const RELEASES_PAGE: &str = "https://github.com/luckySpro/hr-test/releases/latest";

#[derive(Serialize)]
pub struct AppInfo {
    pub version: String,
}

#[tauri::command]
pub fn app_info(app: AppHandle) -> AppInfo {
    AppInfo {
        version: app.package_info().version.to_string(),
    }
}

/// Opens the release page in the system browser.
#[tauri::command]
pub fn open_releases(app: AppHandle) -> Result<(), AppError> {
    use tauri_plugin_opener::OpenerExt;
    app.opener()
        .open_url(RELEASES_PAGE, None::<&str>)
        .map_err(|e| AppError::new("open", e.to_string()))
}

fn config_dir(app: &AppHandle) -> Result<PathBuf, AppError> {
    app.path()
        .app_config_dir()
        .map_err(|e| AppError::new("config", e.to_string()))
}

/// The updater public key from `tauri.conf.json`; a build without one never
/// checks the policy.
fn updater_pubkey(app: &AppHandle) -> Option<String> {
    app.config()
        .plugins
        .0
        .get("updater")?
        .get("pubkey")?
        .as_str()
        .map(str::trim)
        .filter(|k| !k.is_empty())
        .map(str::to_string)
}

/// Checks the signed release policy. Never fails: a check that cannot reach
/// the server falls back to the last verified policy, or reports `unknown`.
#[tauri::command]
pub async fn check_update(app: AppHandle) -> UpdateStatus {
    let current = app.package_info().version.to_string();
    let Ok(dir) = config_dir(&app) else {
        return update::decide(&current, None, Some("no config folder"));
    };
    let cached = update::load_cache(&dir);
    let fresh = match updater_pubkey(&app) {
        Some(key) => update::fetch_policy(&key, &update::bases()).await,
        None => Err("this build has no update key".to_string()),
    };
    let (fresh, failure) = match fresh {
        Ok(p) => (Some(p), None),
        Err(e) => (None, Some(e)),
    };
    let known = update::merge(cached.clone(), fresh);
    if let Some(p) = known.as_ref().filter(|p| Some(*p) != cached.as_ref()) {
        let _ = update::save_cache(&dir, p);
    }
    update::decide(&current, known.as_ref(), failure.as_deref())
}

/// Downloads, verifies and installs the newest release, then restarts.
/// Answers are saved on every click, so there is nothing to save first.
#[tauri::command]
pub async fn install_update(
    app: AppHandle,
    on_progress: tauri::ipc::Channel<serde_json::Value>,
) -> Result<(), AppError> {
    #[cfg(desktop)]
    {
        use tauri_plugin_updater::UpdaterExt;
        let fail = |e: tauri_plugin_updater::Error| AppError::new("update_install", e.to_string());
        let endpoints = update::bases()
            .iter()
            .filter_map(|b| format!("{b}/latest.json").parse().ok())
            .collect();
        let updater = app
            .updater_builder()
            .endpoints(endpoints)
            .map_err(fail)?
            .build()
            .map_err(fail)?;
        let Some(pending) = updater.check().await.map_err(fail)? else {
            return Err(AppError::new("update_none", "没有找到更新的版本"));
        };
        let mut received: u64 = 0;
        pending
            .download_and_install(
                |chunk, total| {
                    received += chunk as u64;
                    let _ = on_progress
                        .send(serde_json::json!({ "received": received, "total": total }));
                },
                || {
                    let _ = on_progress.send(serde_json::json!({ "installing": true }));
                },
            )
            .await
            .map_err(fail)?;
        app.restart();
    }
    #[cfg(mobile)]
    {
        let _ = (app, on_progress);
        Err(AppError::new("update_unsupported", "请在应用商店更新"))
    }
}
