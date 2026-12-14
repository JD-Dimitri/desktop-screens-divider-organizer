// Pas de console noire en version publiée sous Windows.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    dsdo_app_lib::run();
}
