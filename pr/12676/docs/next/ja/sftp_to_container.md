---
navTitle: SSH / SFTP接続
---

<a id="ssh-sftp-container"></a>

# SSH / SFTP接続

実行中のセッションにSSHで接続すると、手元のターミナルやVisual Studio Codeから作業したり、SFTPクライアントでファイルをコピーしたりできます。セッションが終了しても残るのは、[マウントしたフォルダ](sessions_all.md#data-and-storage)（`/home/work/<フォルダ名>`）のファイルだけです。

セッションを開始する前に、SSHキーペアの公開鍵を[ユーザー設定](my_account.md#user-ssh-keypair-management)に登録します。秘密鍵は手元のコンピューターに保管します。今から登録する鍵は、すでに実行中のセッションには入らないため、新しいセッションを開始してください。[Visual Studio Code](#for-visual-studio-code)はパスワードで接続するため、鍵は不要です。

<a id="open-ssh-connection"></a>

## 接続を開く

ブラウザでは、管理者が**TCP アプリを表示**をオンにしている場合にだけ、**SSH / SFTP**と**Visual Studio Code (Desktop)** が表示されます。デスクトップアプリでは常に表示されます。

1. **セッション**ページでセッション名をクリックし、**アプリダイアログを見る**をクリックします。アップロードセッションでは、代わりに**SFTPサーバーの使用**をクリックし、次の手順を省略します。
2. **SSH / SFTP**をクリックします。接続の**ユーザー**、**ホスト**、**ポート**と、`sftp`、`scp`、`rsync`のコマンドがダイアログに表示されます。コマンドは、秘密鍵とファイルのパスを書き換えてから実行します。

接続は、**SSH / SFTP**をクリックするまで作られません。ホストとポートは、接続を開き直すと変わることがあるため、毎回ダイアログで確認してください。管理者が許可している場合は、[**優先ポートを試す**](session_apps.md#use_session)で毎回同じポートを指定できます。そのポートが使用中の場合、接続は失敗します。

ダイアログが開かない場合は、[接続エラー](#connection-errors)をご覧ください。

<a id="for-linux-mac"></a>

## ターミナルから接続する

ダイアログに表示されたホストとポート、秘密鍵のパスを指定します。

```bash
export SESSION_HOST="<ダイアログのホスト>"
export SESSION_PORT="<ダイアログのポート>"
ssh -i ~/.ssh/id_ed25519 -p "$SESSION_PORT" \
  -o StrictHostKeyChecking=no \
  -o UserKnownHostsFile=/dev/null \
  "work@$SESSION_HOST"
```

`work`は、セッションで通常使われるアカウントで、ダイアログには常にこの名前が表示されます。セッションのイメージが別のアカウントを使っている場合は、書き換えます。

鍵ファイルのアクセス権が緩すぎるという警告がSSHで表示された場合は、`chmod 600 ~/.ssh/id_ed25519`を実行してから接続し直します。`Permission denied (publickey)`と表示された場合は、秘密鍵が登録した公開鍵と対になっていることと、セッションの開始前に公開鍵を登録したことを確認します。

ほかの鍵でもログインするには、セッションのターミナルで、`/home/work/.ssh/authorized_keys`ファイルにその公開鍵を追加します。このファイルは、セッションが終了すると削除されます。

<a id="for-windows-filezilla"></a>

## FileZillaでファイルをコピーする

ここではWindowsでの手順を説明します。`.ppk`形式の鍵しか使えないクライアントの場合は、先に、PuTTYと一緒にインストールされるPuTTYgenで秘密鍵を変換します。

1. PuTTYgenで**Conversions**、**Import key**の順にクリックし、秘密鍵のファイルを開きます。
2. **Save private key**をクリックし、`my_key.ppk`などの名前で保存します。

![](images/puttygen_conversion.webp)

次に、FileZillaを設定します。

1. **Settings**、**Connection**、**SFTP**の順に開き、秘密鍵を追加します。変換した場合は、`.ppk`ファイルを追加します。

   ![=628px](images/filezilla_setting.webp)

2. **Site Manager**を開き、プロトコルに**SFTP**を選択し、ダイアログに表示されたホスト、ポート、ユーザーでサイトを作成します。

   ![=798px](images/filezilla_site_setting.webp)

3. 接続します。初回は、ホスト鍵を信頼するかどうかを確認されます。**OK**をクリックします。

<a id="for-visual-studio-code"></a>

## Visual Studio Codeで作業する

手元のコンピューターのVisual Studio Codeから、セッションのファイルを編集し、コードを実行できます。先に[Remote Development拡張機能パック](https://aka.ms/vscode-remote/download/extension)をインストールします。

1. セッションのアプリランチャーで、**Visual Studio Code (Desktop)** をクリックします。
2. **Visual Studio Codeリモート接続SSHパスワード**をコピーします。
3. **ローカルVisual Studio Codeを開く**をクリックします。Visual Studio Codeが起動し、パスワードを求められます。
4. パスワードを貼り付けます。ウィンドウに、セッションの`/home/work`が表示されます。

パスワードが読み込まれない場合は、セッションのターミナルで`cat /home/work/.password`を実行します。

### ボタンを使わずに接続する

1. 同じダイアログで、`Host bai-vscode`で始まる部分をコピーします。
2. `~/.ssh/config`ファイル（Windowsでは`C:\Users\<ユーザー名>\.ssh\config`）に貼り付けます。
3. Visual Studio Codeで**View**、**Command Palette...** の順に開き、**Remote-SSH: Connect to Host...** を実行します。
4. `bai-vscode`を選択します。パスワードを求められたら、ダイアログのパスワードを使います。

![](images/vscode_remote_ssh_select_host.webp)

ポートは変わることがあります。後で接続できなくなったら、ファイルから以前の部分を削除し、新しいものを貼り付けます。

<a id="connection-errors"></a>

## 接続エラー

接続を開けない場合は、通知に理由が表示されます。少し待ってから、アプリをもう一度クリックします。同じメッセージが続く場合は、次の表に従ってください。管理者に問い合わせるときは、セッションの[リソースグループ](sessions_all.md#environments-and-resource-allocation)の名前を伝えます。

| メッセージ | 意味 | 対処 |
|---|---|---|
| **アプリに接続できませんでした。** | 接続を中継するサーバー（App Proxy）に、ブラウザから接続できません。 | ネットワークを確認します。その後、App Proxyが動作しているか、**App Proxy サーバアドレス**が正しいかを管理者に確認してもらいます。WebUIがHTTPSを使っている場合は、App ProxyもHTTPSを使う必要があります。 |
| **サーバーが応答しませんでした (HTTP 504)。** | 途中のサーバーがエラーを返しました。番号は異なることがあります。 | 番号を管理者に伝えます。 |
| **サーバーが時間内に応答しませんでした。** | サーバーが混雑しているか、ファイアウォールが接続を遮断しています。 | サーバー、App Proxy、ファイアウォールを管理者に確認してもらいます。 |
| **プロキシはまだ準備ができていません。** | App Proxyから、使える接続が得られませんでした。デスクトップアプリでは、アプリの中のプロキシが起動中のこともあります。 | デスクトップアプリでは、数秒待つか、アプリを再起動します。それ以外の場合は、App Proxyを管理者に確認してもらいます。 |
| **プロキシ直接 TCP 接続はまだサポートされていません** | このリソースグループのApp ProxyはSSHを中継できません。Jupyterとターミナルは使えます。 | TCPに対応したApp Proxyを用意するよう、管理者に依頼します。 |
| **無効なURLのため、アプリを起動できません。** | App Proxyが返したアドレスを、WebUIが読み取れません。 | 管理者に知らせます。 |
| **アプリサービスを起動できませんでした。** | セッションでSSHサービスを起動できませんでした。多くの場合、代わりにサーバーのメッセージが表示されます。 | 管理者に知らせます。 |
| **Worker not available.** | App ProxyにSSH用のサーバーがないか、空いている接続がありません。 | 不要なセッションを終了します。それでも変わらない場合は、App Proxyの確認を管理者に依頼します。 |
| **現在のアクセスキーではこのセッションにアクセスできません。** | セッションがすでに終了したか、別のアクセスキーで開始されています。 | セッションがまだ実行中かどうかを確認します。実行中の場合は、セッションを開始したアクセスキーをメインアクセスキーに設定します。 |

最初の3つのメッセージは、セッションを[イメージとして保存](my_environments.md#save-session-commit)している間にも表示されることがあります。保存が終わってからやり直してください。
