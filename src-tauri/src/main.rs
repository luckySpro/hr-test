// 在 Windows 发行版里不弹出控制台窗口。
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    wuwei_lib::run()
}
