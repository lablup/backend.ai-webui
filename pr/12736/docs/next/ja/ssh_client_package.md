---
navTitle: クライアントパッケージでSSH接続
---

<a id="establish-ssh-connection-with-backendai-client-package"></a>

# クライアントパッケージでSSH接続

サーバーなど、ブラウザのないコンピューターからは、Backend.AIのコマンドラインクライアントでセッションに接続できます。ブラウザを使える場合は、[**SSH / SFTP**アプリ](sftp_to_container.md#ssh-sftp-container)のほうが簡単です。

<a id="prepare-backendai-client-package"></a>

## クライアントをインストールする

クライアントは、サーバーと同じバージョンでなければなりません。バージョンを確認するには、WebUIの右上の自分の名前をクリックし、**Backend.AIについて**をクリックします。Web UIのバージョンではなく、**Backend.AI Cluster**の後の番号を使います。

<a id="prepare-directly-from-host-with-a-python-virtual-environment"></a>

### pipでインストールする

最新のクライアントにはPython 3.13が必要です。それより新しいバージョンのPythonでは、まだ動作しません。クライアントのほかのバージョンについては、[クライアントのドキュメント](https://client-py.docs.backend.ai)（英語）をご覧ください。サーバーが古い場合は、次の`python3.13`を、そのクライアントに必要なPythonのバージョンに置き換えます。

```bash
export VERSION="<サーバーのバージョン>"
python3.13 -m venv .venv
source .venv/bin/activate
pip install -U pip
pip install "backend.ai-client==${VERSION}"
backend.ai --help
```

管理者がオフにしていなければ、WebUIのユーザーメニューに**ダウンロード**があります。その**CLI**タブには、サーバーのバージョンが入ったインストール用のコマンドが表示されます。その下の`export`の行は、アクセスキーでログインするためのものです。このページの手順で進める場合は、省略してください。

このタブでは、Pythonが不要な、1つのファイルにまとめたクライアントもダウンロードできます。Linux用とApple Silicon搭載Mac用があります。通常は最新バージョンなので、サーバーに合うかどうかを確認してください。`chmod +x`でファイルを実行可能にし、`backend.ai`の代わりに実行します。

<a id="prepare-with-docker-image"></a>

### Dockerで実行する

通常は、[クライアントをpipでインストール](#prepare-directly-from-host-with-a-python-virtual-environment)してください。このイメージがあるのは、一部のバージョンだけです。イメージが見つからないと表示された場合は、pipでインストールします。

```bash
export VERSION="<サーバーのバージョン>"
docker run --rm -it "lablup/backend.ai-client:${VERSION}" bash
```

以降の手順は、コンテナの中で行います。コンテナを終了すると、コンテナとその中のファイルは削除されます。[自分のSSHコマンドとSCPコマンド](#use-your-own-ssh-and-scp-commands)からは、コンテナの中のトンネルに接続できません。これらを使う場合は、クライアントをpipでインストールします。

<a id="setting-up-server-connection-for-cli"></a>

## ログインする

1. クライアントを実行するフォルダに、`.env`という名前のファイルを作成します。アドレスには、ブラウザでWebUIを開くときのアドレスを、`https://webui.example.com`のように、後に続くパスを除いて指定します。

   ```bash
   BACKEND_ENDPOINT_TYPE=session
   BACKEND_ENDPOINT="<WebUIのアドレス>"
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

実行中のセッションの名前が必要です。ここの例では`my-session`とします。名前は**セッション**ページで確認できます。コピーしたファイルを残すには、[マウントしたフォルダ](sessions_all.md#data-and-storage)のあるセッションを使います。

セッションでシェルを開くには、次のコマンドを実行します。鍵を登録していなくても接続できます。

```bash
backend.ai ssh my-session
```

[ユーザー設定](my_account.md#user-ssh-keypair-management)で公開鍵を登録した場合は、秘密鍵のパスを付けます。

```bash
backend.ai ssh my-session -i ~/.ssh/id_ed25519
```

<a id="use-your-own-ssh-and-scp-commands"></a>

### 自分のSSHコマンドとSCPコマンドを使う

秘密鍵は、[ユーザー設定](my_account.md#user-ssh-keypair-management)に登録した公開鍵と対になるものを使います。鍵は、セッションを開始する前に登録します。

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

3. マウントしたフォルダにファイルをコピーするには、同じポートで`scp`を使います。`myfolder`は、自分のフォルダの名前に置き換えます。

   ```bash
   scp -i ~/.ssh/id_ed25519 -P 9922 \
     -o StrictHostKeyChecking=no \
     -o UserKnownHostsFile=/dev/null \
     test_file.xlsx work@127.0.0.1:/home/work/myfolder/
   ```

4. 終わったら、最初のターミナルで`Ctrl+C`を押してトンネルを閉じます。
