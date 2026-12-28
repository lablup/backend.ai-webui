---
navTitle: クライアントパッケージでSSH接続
---

<a id="establish-ssh-connection-with-backendai-client-package"></a>

# Backend.AI クライアントパッケージでSSH接続を設定する

本セクションでは、グラフィカルユーザーインターフェイス（GUI）が使用できない環境で
コンピュートセッションへSSH接続を確立する方法について説明します。

通常、コンピュートセッション（コンテナ）を実行するGPUノードには、外部から直接アクセスできません。
したがって、コンピュートセッションへSSHまたはSFTP接続を確立するには、ユーザーとセッション間の接続を
中継するトンネルを作成するローカルプロキシを起動する必要があります。
Backend.AIクライアントパッケージを使用すると、このプロセスを比較的簡単に設定できます。

<a id="prepare-backendai-client-package"></a>

## Backend.AI クライアントパッケージの準備

<a id="prepare-with-docker-image"></a>

### Dockerイメージで準備する

Backend.AIクライアントパッケージは、Dockerイメージとして提供されています。
次のコマンドでDocker Hubからイメージを取得できます。

```bash
docker pull lablup/backend.ai-client

# 特定のバージョンを使用したい場合は、次のコマンドでイメージを取得できます:
docker pull lablup/backend.ai-client:${VERSION}
```

Backend.AIサーバーのバージョンは、Web UI右上の人物アイコンをクリックすると表示される
「Backend.AIについて」メニューで確認できます。

![=350px](images/check_backend_server_version.webp)

次のコマンドでDockerイメージを実行します。

```bash
docker run --rm -it lablup/backend.ai-client bash
```

コンテナ内で`backend.ai`コマンドが利用可能かどうかを確認します。利用可能な場合は、
ヘルプメッセージが表示されます。

```bash
backend.ai
```

<a id="prepare-directly-from-host-with-a-python-virtual-environment"></a>

### Python仮想環境でホストから直接準備する

Dockerが使用できない、または使用したくない場合は、ホストマシンに直接Backend.AIクライアント
パッケージをインストールできます。前提条件は次のとおりです。

- 必要なPythonのバージョンは、Backend.AIクライアントのバージョンによって異なる場合があります。
  互換性マトリクスは https://github.com/lablup/backend.ai#python-version-compatibility で確認できます。
- `clang`コンパイラが必要になる場合があります。
- `indygreg`のPythonバイナリを使用する場合は、`zstd`パッケージが必要になる場合があります。

パッケージのインストールには、Python仮想環境を使用することをお勧めします。
一つの方法として、`indygreg`リポジトリの静的ビルドされたPythonバイナリを使用する方法があります。
次のページからローカルマシンのアーキテクチャに合ったバイナリをダウンロードして解凍します。

- https://github.com/indygreg/python-build-standalone/releases
- 一般的なx86ベースのUbuntu環境を使用している場合、次のようにダウンロードして展開できます。

  ```bash
  $ wget https://github.com/indygreg/python-build-standalone/releases/download/20240224/cpython-3.11.8+20240224-x86_64-unknown-linux-gnu-pgo-full.tar.zst
  $ tar -I unzstd -xvf *.tar.zst
  ```

バイナリを解凍すると、現在のディレクトリの下に`python`ディレクトリが作成されます。
次のコマンドを実行することで、ダウンロードしたPythonのバージョンを確認できます。

```shellsession
$ ./python/install/bin/python3 -V
Python 3.11.8
```

システム上の他のPython環境に影響を与えないよう、別のPython仮想環境を作成することをお勧めします。
次のコマンドを実行すると、`.venv`ディレクトリの下にPython仮想環境が作成されます。

```bash
./python/install/bin/python3 -m venv .venv
```

仮想環境をアクティブにします。新しい仮想環境がアクティブになっているため、
`pip list`コマンドを実行すると`pip`と`setuptools`パッケージのみがインストールされていることが確認できます。

```shellsession
$ source .venv/bin/activate
(.venv) $ pip list
Package    Version
---------- -------
pip        24.0
setuptools 65.5.0
```

次に、Backend.AIクライアントパッケージをインストールします。サーバーのバージョンに合わせて
クライアントパッケージをインストールします。ここでは、バージョンが23.09であると仮定します。
`netifaces`パッケージでインストール関連のエラーが発生する場合は、`pip`と`setuptools`のバージョンを
下げる必要があるかもしれません。`backend.ai`コマンドが利用可能かどうかを確認します。

```bash
(.venv) $ pip install -U pip==24.0 && pip install -U setuptools==65.5.0
(.venv) $ pip install -U backend.ai-client~=23.09
(.venv) $ backend.ai
```

<a id="setting-up-server-connection-for-cli"></a>

## CLIのサーバー接続設定

`.env`ファイルを作成し、次の内容を追加します。`webserver-url`には、ブラウザからWeb UIサービスに
接続するときに使用するアドレスと同じものを使用します。

```bash
BACKEND_ENDPOINT_TYPE=session
BACKEND_ENDPOINT=<webserver-url>
```

次のCLIコマンドを実行してサーバーに接続します。ブラウザからログインする際に使用する
メールアドレスとパスワードを入力します。問題がなければ、`Login succeeded`というメッセージが表示されます。

```shellsession
$ backend.ai login
User ID: myuser@test.com
Password:
✓ Login succeeded.
```

<a id="sshscp-connection-to-computation-session"></a>

## コンピュートセッションへのSSH/SCP接続

ブラウザから、データをコピーしたいフォルダをマウントしてコンピュートセッションを作成します。
CLIを使用してセッションを作成することも可能ですが、便宜上、ブラウザから作成したと仮定します。
作成したコンピュートセッションの名前を覚えておきます。ここでは`ibnFmWim-session`と仮定します。

単純にSSH接続したい場合は、次のコマンドを実行します。

```shellsession
$ backend.ai ssh ibnFmWim-session
∙ running a temporary sshd proxy at localhost:9922 ...
work@main1[ibnFmWim-session]:~$
```

ご自身のSSH秘密鍵で明示的にsshコマンドを実行したい場合は、
まず次のコマンドを実行して、ローカルマシンからコンピュートセッションへの接続を中継する
ローカルプロキシサービスを起動する必要があります。`-b`オプションを使用することで、
ローカルマシンで使用するポート（9922）を指定できます。

```shellsession
$ backend.ai app ibnFmWim-session sshd -b 9922
∙ A local proxy to the application "sshd" provided by the session "ibnFmWim-session" is available at:
tcp://127.0.0.1:9922
```

ローカルマシンで別のターミナルウィンドウを開きます。
[SSHキーペア管理](my_account.md#user-ssh-keypair-management)で登録したキーペアの秘密鍵を使用して、
次のようにSSH接続できます。ローカルプロキシをポート9922で起動したため、
接続先アドレスは127.0.0.1、ポートは9922にする必要があります。接続には、ユーザーアカウント`work`を使用します。

```shellsession
$ ssh \
-o StrictHostKeyChecking=no \
-o UserKnownHostsFile=/dev/null \
-i ~/.ssh/id_ed25519 \
-p 9922 \
work@127.0.0.1
Warning: Permanently added '[127.0.0.1]:9922' (RSA) to the list of known hosts.
work@
```

同様に、`scp`コマンドを使用してファイルをコピーすることもできます。
この場合は、セッションが終了した後もファイルを保持するために、コンピュートセッション内の
マウントされたフォルダにファイルをコピーする必要があります。

```shellsession
$ scp \
-o StrictHostKeyChecking=no \
-o UserKnownHostsFile=/dev/null \
-i ~/.ssh/id_ed25519 \
-P 9922 \
test_file.xlsx work@127.0.0.1:/home/work/myfolder/
Warning: Permanently added '[127.0.0.1]:9922' (RSA) to the list of known hosts.
test_file.xlsx
```

すべての作業が完了したら、最初のターミナルで`Ctrl-C`を押してローカルプロキシサービスをキャンセルします。
