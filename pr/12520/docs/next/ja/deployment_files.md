---
navTitle: デプロイの設定ファイル
---

<a id="custom-runtime-config-files"></a>

# デプロイの設定ファイル

デプロイの設定は、ファイルにしてモデルと同じフォルダに置いておけます。そのフォルダをデプロイする人は、設定する項目が少なくて済みます。ファイルは2つあり、どちらも省略できます。

| ファイル | 内容 |
|---|---|
| `model-definition.yaml` | サーバーの起動方法と確認方法: コマンド、ポート、ヘルスチェック |
| `deployment-config.yaml` | 実行する環境: イメージ、リソース、環境変数 |

これらを使うのは、**Custom**のように、モデルフォルダのファイルを読み込むランタイムだけです。vLLMとSGLangでは、どちらのファイルも使われません。

<a id="model-definition-guide"></a>

## モデル定義ファイルを書く

次の例では、小さなWebサーバーを起動し、10秒ごとに確認します。

```yaml
models:
  - name: "simple-http-server"
    model_path: "/models"
    service:
      start_command:
        - python
        - -m
        - http.server
        - --directory
        - /models
        - "8000"
      port: 8000
      health_check:
        path: /
        interval: 10.0
        max_retries: 10
        max_wait_time: 15.0
        expected_status_code: 200
        initial_delay: 1800.0
```

1. 内容を書き換え、`model-definition.yaml`という名前で保存します。`model-definition.yml`でもかまいません。
2. モデルフォルダの一番上の階層に[アップロード](#uploading-model-definition-file-to-model-type-folder)します。
3. デプロイがまだない場合は[作成](deployment.md#create-deployment)し、実行時の設定である[リビジョンを追加](deployment.md#add-revision)します。ランタイムは**Custom**を選択し、**コマンド**、**ポート**、起動前アクションは空欄のままにします。
4. デプロイのページに**デプロイの準備が完了しました**というバナーが表示されるまで待ちます。表示されない場合は、[デプロイが開始されないとき](deployment_manage.md#deployment-does-not-start)をご覧ください。

別の名前や別の場所のファイルを使うには、[モデル定義ファイルパス](deployment_settings.md#advanced-settings)にパスを入力します。

<a id="model-definition-fields"></a>

### フィールド

| フィールド | 必須 | 意味 |
|---|---|---|
| `name` | はい | モデルの名前 |
| `model_path` | はい | レプリカの中でのモデルフォルダの場所。**モデルフォルダーのマウント先**を変更しない限り、`/models`です。 |
| `service` | モデルを提供する場合 | 以下のフィールドを含みます |
| `service.start_command` | はい | サーバーを起動するコマンド。文字列またはリストで書き、`service.shell`のシェルで実行されます。リストで書くと、`$`や`&&`などの記号は文字としてそのまま渡されます。 |
| `service.shell` | いいえ | コマンドを実行するシェル。省略すると`/bin/bash`です。イメージに含まれている必要があります。シェルを使わずに実行するには、`shell: ""`と書きます。 |
| `service.port` | はい | サーバーが待ち受けるポート |
| `service.pre_start_actions` | いいえ | サーバーの起動前に、順番に実行する[アクション](#prestart-actions) |
| `service.health_check` | いいえ | 以下のフィールドを含みます。省略すると、レプリカは確認されません。 |

`health_check`の中のフィールドは次のとおりです。

| フィールド | デフォルト | 意味 |
|---|---|---|
| `path` | 必須 | 呼び出すパス。例: `/health` |
| `interval` | 10 | 確認の間隔（秒） |
| `max_retries` | 10 | この回数だけ続けて失敗すると、レプリカは異常とみなされます |
| `max_wait_time` | 15 | 1回の応答を待つ時間（秒） |
| `expected_status_code` | 200 | 正常な応答のHTTPステータス |
| `initial_delay` | 1800 | 起動したレプリカが最初の確認に成功するまでの猶予（秒）。それまでの失敗は数えられません。時間内に成功しないと停止します。読み込みにこれより時間がかかるモデルでは、長くします。 |

<a id="understanding-health-check-behavior"></a>

### ヘルスチェックの動作

ユーザーのリクエストは、接続を受け付けるレプリカにだけ送られます。接続は受け付けても応答しないレプリカには、停止するまでリクエストが送られることがあります。確認に続けて失敗したレプリカは異常とみなされます。その後、通常は1分以内に停止し、新しいレプリカに置き換えられます。ただし、管理者がリソースグループで別の設定にしている場合は、その設定に従います。

![](images/health_check_app_proxy.svg)

レプリカの状態は、次のように移り変わります。

![](images/health_check_state_machine.svg)

画面に表示される状態によって、リクエストの送り先が決まるわけではありません。異常なレプリカにも、停止するまではリクエストが送られることがあります。

<a id="time-to-unhealthy"></a>

応答しないレプリカが停止するか、異常とみなされるまでの時間は、次のとおりです。

| 状況 | 時間と結果 | デフォルト |
|---|---|---|
| 一度も確認に成功していない | `initial_delay`が過ぎると停止します | 30分 |
| それまで正常だった | 確認がすぐに失敗する場合（サーバーが終了したときなど）は、約`interval × max_retries`が過ぎると異常とみなされます。サーバーが応答しなくなったときは、確認のたびに`max_wait_time`まで待つため、さらに時間がかかります。 | 約100秒。サーバーが応答しなくなったときは数分 |

<a id="prestart-actions"></a>

### 起動前アクション

アクションは`service`の下に書きます。アクションごとに、名前を`action`に、引数を`args`に書きます。

```yaml
models:
  - name: "my-model"
    model_path: "/models"
    service:
      pre_start_actions:
        - action: mkdir
          args:
            path: /models/tmp
      start_command: "python /models/server.py"
      port: 8000
```

| アクション | 説明 | 引数 |
|---|---|---|
| `write_file` | ファイルを書き込みます。同じ名前のファイルがあれば、常に置き換えます。 | `filename`、`body`（行のリスト）、`mode`（アクセス権。省略すると`644`） |
| `write_tempfile` | `.py`で終わる一時的な名前のファイルを書き込みます。別のアクションでそのファイルを使う場合は、名前を指定できる`write_file`を使います。 | `body`（内容の文字列）、`mode`（省略すると`644`） |
| `run_command` | データの準備など、自動的に終了するコマンドを実行します | リスト形式の`command`。例: `["python3", "/models/prepare.py"]` |
| `mkdir` | フォルダを作成します | `path` |
| `log` | ログにメッセージを書き込みます | `message`、`debug`（`true`はデバッグメッセージ） |

<a id="service-definition-file"></a>

## deployment-config.yamlでデフォルト値を設定する

1. 次のようなファイルを`deployment-config.yaml`という名前で保存します。

   ```yaml title="deployment-config.yaml"
   image: "example.com/model-server:latest"
   architecture: "x86_64"

   resource_slots:
     cpu: 4
     mem: "16gb"
     "cuda.shares": "0.5"

   environ:
     MODEL_NAME: "example-model-name"

   resource_opts:
     shmem: "8g"
   ```

2. モデルフォルダの一番上の階層に[アップロード](#uploading-model-definition-file-to-model-type-folder)します。
3. これらのファイルを読み込むランタイムの[プリセットでフォルダをデプロイ](deployment.md#quick-deploy)します。**高度な設定モード**では、フォームが必ず独自の値を送るため、ファイルにあるイメージ、CPU、メモリ、共有メモリの値は使われません。

| フィールド | 意味 |
|---|---|
| `image` | このサーバーに登録されているイメージの完全な名前。プリセットのイメージの名前は、プリセットの横のⓘボタンで確認できます。それ以外は管理者に確認してください。`architecture`と一緒に指定したときにだけ有効です。 |
| `architecture` | イメージのCPUアーキテクチャ。例: `x86_64`、`aarch64` |
| `resource_slots` | レプリカ1つあたりのリソース。`cpu`、単位を付けた`mem`、アクセラレータ（GPUの一部を使う`"cuda.shares"`や、GPU全体を使う`"cuda.device"`など）を指定します。ドットを含む名前は引用符で囲みます。 |
| `environ` | 環境変数。値はすべて文字列にする必要があるため、数値は引用符で囲みます。 |
| `resource_opts` | 共有メモリの量を指定する`shmem`などの追加オプション |

ファイルに構文エラーや型の違う値があると、そのフォルダからリビジョンを作成できません。プリセットでデプロイした場合は、リビジョンのないデプロイが一覧に残ります。それを削除し、ファイルを直してからもう一度デプロイします。

<a id="deployment-config-priority"></a>

### 値の優先順位

同じ値を複数の場所で設定した場合は、次の一覧で後にあるものが使われます。

1. デプロイプリセット
2. `deployment-config.yaml`
3. リビジョンを追加するときに入力した値、またはAPIで送った値

`resource_slots`、`resource_opts`、`environ`は、項目ごとに合成されます。後の場所で設定していない項目は、前の値のまま残ります。

リビジョンを追加するときに入力したコマンドとポートは、`model-definition.yaml`の値より優先されます。

`deployment-config.yaml`がない場合は、以前の構成で使われていた`service-definition.toml`も読み込まれます。新しいフォルダでは`deployment-config.yaml`を使ってください。

<a id="uploading-model-definition-file-to-model-type-folder"></a>

## ファイルをアップロードする

1. モデルフォルダがまだない場合は、**使用モード**を**モデル**にして[作成](vfolder.md#create-storage-folder)します。
2. **データ**ページで、**使用モード**フィルターを**モデル**に設定してフォルダを探し、フォルダ名をクリックします。
3. フォルダの一番上の階層に[ファイルをアップロード](vfolder.md#explore-folder)します。

![](images/model_definition_file_upload.webp)

ファイルはその場で編集することもできます。WebUIのエディターには、ファイルの構造の誤りが表示されます。誤りがあるまま保存しようとすると、確認を求められます。編集した内容は、すでに実行中のデプロイには反映されません。新しい値を使うには、[リビジョンを追加](deployment.md#add-revision)します。
