---
navTitle: インストール
---

# インストール

WebUIはブラウザで開くだけで使えます。デスクトップアプリもあります。できることはほぼ同じですが、デスクトップアプリでしか使えない接続があります。たとえば、[SSHとSFTP](sftp_to_container.md#ssh-sftp-container)をアプリからしか許可していないサーバーがあります。

<a id="supported-browsers"></a>

## ブラウザで使う

管理者から知らされたアドレスを開きます。ブラウザは次のバージョン以降が必要です。

| ブラウザ | バージョン |
|---|---|
| Chrome | 123 |
| Edge | 123 |
| Safari | 17.5 |
| Firefox | 125 |

これより古いブラウザでは、WebUIの代わりにメッセージが表示されます。ブラウザを更新してください。更新できない場合は、**Use anyway**、**Continue**の順にクリックします。ただし、WebUIの一部が動作しないことがあります。

<a id="install-the-desktop-app"></a>

## デスクトップアプリをインストールする

1. ファイルを入手します。ブラウザでログインできる場合は、ユーザーメニューの[ダウンロード](header.md#download-the-app)を使います。できない場合は、[リリースページ](https://github.com/lablup/backend.ai-webui/releases)から最新バージョンを入手します。[サーバーが古い](login.md#unsupported-manager-version)ために最新のアプリでログインできない場合は、どのバージョンが合うかを管理者に確認してください。
2. リリースページを使う場合は、コンピューターに合うファイルを選びます。名前は`backend.ai-desktop`で始まります。

   | オペレーティングシステム | 名前に含まれる文字 | ファイル形式 |
   |---|---|---|
   | Windows | `win` | `.zip` |
   | macOS | `macos` | `.dmg` |
   | Linux | `linux` | `.deb`または`.zip` |

   AppleシリコンなどのARMプロセッサでは`arm64`を、IntelとAMDでは`x64`を選びます。

3. `.dmg`または`.deb`ファイルの場合は、開いてアプリをインストールします。`.zip`ファイルの場合は展開します。
4. **Backend.AI Desktop**を起動します。開発元を確認できないという警告が表示されることがあります。上の2つの場所から入手したファイルであれば、コンピューターのセキュリティ設定で許可します。
5. **ログインエンドポイント**の入力を求められたら、[サーバーのアドレス](login.md#api-endpoint)を入力します。その後、[ログイン](login.md#log-in-to-the-webui)します。
