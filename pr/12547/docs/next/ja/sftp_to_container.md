---
navTitle: コンピュートセッションへのSFTP接続
---

<a id="ssh-sftp-container"></a>

# SSH/SFTP によるコンピュートセッションへの接続

Backend.AIは、作成したコンピュートセッション（コンテナ）へのSSH/SFTP接続をサポートしています。このセクションでは、その方法を学びます。

<a id="for-linux-mac"></a>

## Linux / マック 用

まず、コンピュートセッションを作成します。セッション名をクリックしてセッションの詳細を開き、**アプリダイアログを見る**ボタンをクリックしてから、SSH / SFTPアイコンをクリックします。すると、コンテナ内部からのSSH/SFTPアクセスを許可するデーモンが起動し、WebUIアプリはローカルプロキシサービスを通じてデーモンと対話します。

:::note
SSH/SFTP接続は、SSH/SFTPアイコンをクリックするまで、セッションに対して確立できません。WebUIアプリを閉じて再度起動すると、ローカルプロキシとWebUIアプリ間の接続が初期化されるため、再度SSH/SFTPアイコンをクリックする必要があります。
:::

次に、SSH/SFTP接続情報が記載されたダイアログが表示されます。
このダイアログには、接続に使用する**ユーザー**、**ホスト**、**ポート**の値と、
そのまま使用できる`sftp`、`scp`、`rsync`のコマンド例が表示されます。
接続にはご自身のSSHキーペアを使用します。セッションを作成する前に、
ユーザー設定ページの[SSHキーペア管理](my_account.md#user-ssh-keypair-management)で公開鍵を登録し、
対応する秘密鍵をローカルマシンに保管してください。

![=800px](images/SSH_SFTP_connection.webp)
<!-- TODO: Recapture the dialog without the Download SSH Key button -->

![](images/sftp_app.webp)

接続先のアドレスは、必ずこのダイアログの**ホスト**と**ポート**の値を使用してください。
これらの値は、Backend.AIの利用方法によって異なります。
接続情報を解決できない場合、ダイアログは開かず、エラー通知でその理由が示されます。
[接続エラー](#connection-errors)を参照してください。

ご自身のSSH秘密鍵でコンピュートセッションにSSH接続するには、
シェル環境で次のコマンドを実行します。
`-i`オプションの後に秘密鍵ファイルのパスを、
`-p`オプションの後にダイアログに表示されたポート番号を記述し、
ダイアログに表示されたホストを接続先アドレスとして使用します。
コンピュートセッション内のユーザーは通常`work`に設定されていますが、
セッションで他のアカウントを使用している場合は、`work@<ホスト>`の`work`の部分を
実際のセッションアカウントに変更する必要があります。
コマンドを正しく実行すると、コンピュートセッションへのSSH接続が確立され、
コンテナのシェル環境が表示されます。
以下の例のホストとポートは、実際のダイアログに表示されたホストとポートに
置き換えて使用してください。

```shellsession
$ ssh \
    -i ~/.ssh/id_ed25519 -p 30722 \
    -o StrictHostKeyChecking=no \
    -o UserKnownHostsFile=/dev/null \
    work@127.0.0.1
Warning: Permanently added '[127.0.0.1]:30722' (RSA) to the list of known hosts.
f310e8dbce83:~$
```

SFTPで接続する方法もほぼ同じです。SFTPクライアントを実行し、公開鍵ベースの接続方法を設定した後、
SSH秘密鍵としてご自身の秘密鍵ファイルを指定するだけです。
各FTPクライアントによって設定方法が異なる場合があるため、詳細は各FTPクライアントのマニュアルを参照してください。

:::note
SSH/SFTP接続ポート番号は、セッションが作成されるたびにランダムに割り当てられます。
特定のSSH/SFTPポート番号を使用したい場合は、SSH / SFTPアイコンをクリックする前に、
アプリダイアログで**優先ポートを試す**にチェックを入れ、1025～65534のポート番号を入力します。
このオプションが表示されない場合は、管理者に有効化を依頼してください。
ただし、2つ以上のコンピュートセッションから同時にSSH/SFTP接続が行われた場合、
2番目のSSH/SFTP接続では指定されたポートを使用できないため（最初のSSH/SFTP接続が既に使用しているため）、
ランダムなポート番号が割り当てられます。
:::

:::note
`.ssh`という名前のユーザータイプのフォルダを作成し、そのフォルダの`authorized_keys`ファイルに
公開鍵を追記すると、追記した公開鍵でも接続できます。
:::

:::note
次のような警告メッセージが表示された場合は、秘密鍵ファイルのパーミッションを600に変更してから再度お試しください。
（`chmod 600 "<秘密鍵のパス>"`）

![](images/bad_permissions.webp)
:::

<a id="connection-errors"></a>

### 接続エラー

SSH/SFTP接続を開く際、WebUIはセッション内でSSH/SFTPサービスを起動し、
セッションが属するリソースグループのApp Proxyを通じて接続情報を取得します。
いずれかの段階で失敗した場合、接続ダイアログは開かず、代わりにその理由を伝える通知が表示されます。
主なメッセージは次のとおりです。

- **アプリに接続できませんでした。ネットワーク接続を確認してください。**:
  ブラウザがApp Proxyに到達できなかったか、その応答を読み取れなかった場合です。
  App Proxyが停止している、ファイアウォールによってブロックされている、
  あるいはWebUIがHTTPSを使用しているのにApp ProxyがHTTPで提供されている可能性があります。
  ネットワーク接続を確認してから、再度お試しください。
  メッセージが繰り返し表示される場合は、App Proxyが動作していること、
  および該当リソースグループの**App Proxy サーバアドレス**が正しいことの確認を管理者に依頼してください。
- **サーバーが応答しませんでした (HTTP 504)。**:
  ゲートウェイなど、接続経路上のサーバーが、正常な応答の代わりにエラーページを返した場合です。
  数字はHTTPステータスコードで、状況によって異なります。
  しばらく待ってから、SSH/SFTPアイコンを再度クリックしてください。
  メッセージが繰り返し表示される場合は、この数字とあわせて管理者に報告してください。
- **サーバーが時間内に応答しませんでした。**: 制限時間内に応答がなかった場合です。
  サーバーが混雑しているか、ファイアウォールが応答を返さずに接続を遮断している可能性があります。
  しばらく待ってから、SSH/SFTPアイコンを再度クリックしてください。
  メッセージが繰り返し表示される場合は、管理者にBackend.AIサーバー、App Proxy、ファイアウォールの確認を依頼してください。
- **プロキシはまだ準備ができていません。詳細については、プロキシ設定を確認してください。**:
  App Proxyは応答しましたが、使用可能な接続情報を返さなかった場合です。
  SSH/SFTPアイコンを再度クリックしてください。
  メッセージが繰り返し表示される場合は、管理者に該当リソースグループのApp Proxyの確認を依頼してください。
  WebUIデスクトップアプリでは、アプリに内蔵されたローカルプロキシがまだ起動していない場合にも、このメッセージが表示されます。
  その場合は、数秒待ってからアイコンを再度クリックするか、アプリを再起動してください。
- **プロキシ直接 TCP 接続はまだサポートされていません**: App Proxyは応答しましたが、
  SSH/SFTPに必要な直接TCP接続を提供していない場合です。
  同じセッションでも、Jupyter Notebookやターミナルなどのウェブベースのアプリは引き続き利用できます。
  管理者に該当リソースグループでTCPに対応したApp Proxyを有効化するよう依頼してください。
- **無効なURLのため、アプリを起動できません。**: App ProxyがWebUIで解釈できないアドレスを返した場合です。
  SSH/SFTPアイコンを再度クリックし、それでもメッセージが表示される場合は、
  セッションが属するリソースグループ名とあわせて管理者に報告してください。

<a id="for-windows-filezilla"></a>

## Windows / FileZilla 用

Backend.AI WebUIアプリは、OpenSSHベースの公開鍵接続（RSA2048）をサポートしています。
Windows上でPuTTYなどのクライアントを使用してアクセスするには、
PuTTYgenなどのプログラムを使用して秘密鍵を`ppk`ファイルに変換する必要があります。
変換方法については、次のリンクを参照してください:
https://wiki.filezilla-project.org/Howto 。
本セクションでは、わかりやすく説明するために、WindowsでFileZillaクライアントを使用して
SFTPに接続する方法を紹介します。

Linux/Macでの接続方法を参考に、コンピュートセッションを作成し、接続ポートを確認して、
ユーザー設定で登録したキーペアの秘密鍵を用意します。秘密鍵がOpenSSHベースの鍵で、
Windows専用またはppk形式の鍵のみをサポートするクライアントを使用する場合は、変換が必要です。
ここでは、PuTTYと共にインストールされるPuTTYgenプログラムを使用して変換します。
PuTTYgenを実行した後、Conversionsメニューの「import key」をクリックします。
ファイルオープンダイアログで、秘密鍵ファイルを選択します。
PuTTYgenの「Save private key」ボタンをクリックし、`.ppk`ファイル（例: `my_key.ppk`）として保存します。

![](images/puttygen_conversion.webp)

FileZillaクライアントを起動した後、「Settings-Connection-SFTP」に移動し、
変換した`.ppk`鍵ファイル（OpenSSHをサポートするクライアントの場合は元の秘密鍵ファイル）を登録します。

![=628px](images/filezilla_setting.webp)

サイトマネージャーを開き、新しいサイトを作成し、次のように接続情報を入力します。

![=798px](images/filezilla_site_setting.webp)

コンテナに初めて接続する際、次のような確認ポップアップが表示される場合があります。
「OK」ボタンをクリックしてホスト鍵を保存します。

![=501px](images/unknown_host_key.webp)

しばらくすると、次のように接続が確立されたことが確認できます。
このSFTP接続を使用して、`/home/work/`やその他のマウントされたストレージフォルダに
大容量のファイルを転送できるようになります。

![](images/filezilla_connection_established.webp)

<a id="for-visual-studio-code"></a>

## Visual Studio Code 用

Backend.AIは、コンピュートセッションへのSSH/SFTP接続を通じて、
ローカルのVisual Studio Codeで開発することをサポートしています。
接続が完了すると、コンピュートセッション上の任意の場所にあるファイルやフォルダを操作できます。
このセクションでは、その方法について学びます。

まず、Visual Studio CodeとRemote Development拡張機能パックをインストールする必要があります。

リンク: https://aka.ms/vscode-remote/download/extension

![](images/vscode_install_remote_ssh.webp)

拡張機能をインストールした後、コンピュートセッションのSSH接続を設定します。
VSCode Remote Connectionダイアログで、コピーアイコンボタンをクリックして
Visual Studio Codeのリモート用SSHパスワードをコピーします。
また、ダイアログに表示されたホストとポート番号も覚えておきます。

![=418px](images/download_ssh_key.webp)

次に、SSH configファイルを設定します。`~/.ssh/config`ファイル（Linux/Macの場合）または
`C:\Users\[ユーザー名]\.ssh\config`（Windowsの場合）を編集し、次のブロックを追加します。
`Hostname`と`Port`には、ダイアログに表示されたホストとポート番号を入力します。
便宜上、ホスト名を`bai-vscode`に設定します。任意のエイリアスに変更可能です。

```
Host bai-vscode
User work
# 前に控えておいたホストとポート番号を入力する
Hostname 127.0.0.1
Port 49335
StrictHostKeyChecking no
UserKnownHostsFile /dev/null
```

次に、Visual Studio Codeで`View`メニューから`Command Palette...`を選択します。

![](images/vscode_view_commandpalett.webp)

Visual Studio Codeは、接続先のホストのタイプを自動的に検出します。
`Remote-SSH: Connect to Host...`を選択しましょう。

![](images/vscode_remote_ssh_connect.webp)

`.ssh/config`内のホストのリストが表示されます。接続するホストを選択してください。
ここでは`bai-vscode`を選択します。

![](images/vscode_remote_ssh_select_host.webp)

ホスト名を選択すると、リモートのコンピュートセッションにアクセスします。
接続が完了すると、空のウィンドウが表示されます。ステータスバーで、
どのホストに接続しているかをいつでも確認できます。

![=333px](images/vscode_connect_finish.webp)

その後は、いつものように`File > Open...`または`File > Open Workspace...`メニューから、
リモートホスト上の任意のフォルダやワークスペースを開くことができます。

![=614px](images/vscode_connected_host_file_open.webp)
