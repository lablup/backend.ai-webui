---
navTitle: クライアントパッケージでSSH接続
---

<a id="establish-ssh-connection-with-backendai-client-package"></a>

# クライアントパッケージでSSH接続

サーバーなど、ブラウザのないコンピューターからは、Backend.AIのコマンドラインクライアントでセッションに接続できます。ブラウザを使える場合は、[**SSH / SFTP**アプリ](#ssh-sftp-container)のほうが簡単です。

<a id="prepare-backendai-client-package"></a>

## クライアントをインストールする

クライアントは、サーバーと同じバージョンでなければなりません。バージョンを確認するには、WebUIの右上のユーザーアイコンをクリックし、**Backend.AIについて**をクリックします。

<a id="prepare-directly-from-host-with-a-python-virtual-environment"></a>

### pipでインストールする

最新のクライアントにはPython 3.13が必要です。ほかのバージョンについては、[クライアントのドキュメント](https://client-py.docs.backend.ai)（英語）をご覧ください。

```bash
export VERSION="<version of your server>"
python3.13 -m venv .venv
source .venv/bin/activate
pip install -U pip
pip install "backend.ai-client==${VERSION}"
backend.ai --help
```

管理者が許可している場合は、WebUIのユーザーメニューに**ダウンロード**があります。その**CLI**タブには、サーバーのバージョンが入ったコマンドが表示されます。Pythonが不要な、1つのファイルにまとめたクライアントもダウンロードできます。

<a id="prepare-with-docker-image"></a>

### Dockerで実行する

```bash
export VERSION="<version of your server>"
docker run --rm -it "lablup/backend.ai-client:${VERSION}" bash
```

<a id="setting-up-server-connection-for-cli"></a>

## ログインする

1. クライアントを実行するフォルダに、`.env`という名前のファイルを作成します。アドレスには、ブラウザでWebUIを開くときのアドレスを指定します。

   ```bash
   BACKEND_ENDPOINT_TYPE=session
   BACKEND_ENDPOINT="<address of the WebUI>"
   ```

2. WebUIで使っているメールアドレスとパスワードでログインします。

   ```shellsession
   $ backend.ai login
   User ID: user@example.com
   Password:
   ✓ Login succeeded.
   ```

<a id="sshscp-connection-to-computation-session"></a>

## セッションに接続する

実行中のセッションの名前が必要です。ここの例では`my-session`とします。コピーしたファイルを残すには、[マウントしたフォルダ](#data-and-storage)のあるセッションを使います。

セッションでシェルを開くには、次のコマンドを実行します。

```bash
backend.ai ssh my-session
```

### 自分のSSHコマンドとSCPコマンドを使う

秘密鍵は、[ユーザー設定](#user-ssh-keypair-management)に登録した公開鍵と対になるものを使います。

1. 手元のコンピューターのポート9922からセッションへのトンネルを開き、実行したままにします。

   ```bash
   backend.ai app my-session sshd -b 9922
   ```

2. 別のターミナルで、ユーザー`work`としてそのポートに接続します。

   ```bash
   ssh -i ~/.ssh/id_ed25519 -p 9922 \
     -o StrictHostKeyChecking=no \
     -o UserKnownHostsFile=/dev/null \
     work@127.0.0.1
   ```

3. マウントしたフォルダにファイルをコピーするには、同じポートで`scp`を使います。

   ```bash
   scp -i ~/.ssh/id_ed25519 -P 9922 \
     -o StrictHostKeyChecking=no \
     -o UserKnownHostsFile=/dev/null \
     test_file.xlsx work@127.0.0.1:/home/work/myfolder/
   ```

4. 終わったら、最初のターミナルで`Ctrl-C`を押してトンネルを閉じます。
