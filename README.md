# BeepFlow

Player de música local, offline e multiplataforma (Desktop e Android), construído com Tauri 2.0 + Vue 3.

## Stack

- **Backend:** Rust + Tauri 2.0
- **Frontend:** Vue 3 (Composition API) + Vite + TypeScript + Pinia
- **Estilização:** Tailwind CSS

## Desenvolvimento

```bash
npm install
npm run tauri dev
```

## Android

O projeto ainda não tem o alvo Android inicializado (`src-tauri/gen/android` não existe neste
ambiente por falta de Java/Android SDK/NDK). Para preparar:

```bash
npm run tauri android init
```

Após a inicialização, adicione ao `src-tauri/gen/android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
<uses-permission android:name="android.permission.READ_MEDIA_AUDIO" />
```

`READ_EXTERNAL_STORAGE` cobre Android ≤ 12 (API 32); `READ_MEDIA_AUDIO` é obrigatória a partir do
Android 13 (API 33) para leitura de arquivos de áudio no armazenamento compartilhado.

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/) + [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)
