---
navTitle: デプロイの設定ファイル
---

<a id="custom-runtime-config-files"></a>

# デプロイの設定ファイル

デプロイの設定は、ファイルにしてモデルと同じフォルダに置いておけます。そのフォルダをデプロイする人は、設定する項目が少なくて済みます。どちらのファイルも省略できます。

| ファイル | 内容 |
|---|---|
| `model-definition.yaml` | サーバーの起動方法と確認方法: コマンド、ポート、ヘルスチェック |
| `deployment-config.yaml` | 実行する環境: イメージ、リソース、環境変数 |

これらを使うのは、**Custom**のように、モデルフォルダのファイルを読み込むランタイムだけです。vLLMとSGLangは、どちらも無視します。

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
        - /home/work
        - "8000"
      port: 8000
      health_check:
        path: /
        interval: 10.0
        max_retries: 10
        max_wait_time: 15.0
        expected_status_code: 200
        initial_delay: 60.0
```

1. 内容を書き換え、`model-definition.yaml`という名前で保存します。`model-definition.yml`でもかまいません。
2. モデルフォルダの一番上の階層に[アップロード](#uploading-model-definition-file-to-model-type-folder)します。
3. ランタイムを**Custom**にして[リビジョンを追加](deployment.md#add-revision)し、**コマンド**、**ポート**、起動前アクションは空欄のままにします。

別の名前や別の場所のファイルを使うには、[モデル定義ファイルパス](deployment_settings.md#advanced-settings)にパスを入力します。

<a id="model-definition-fields"></a>

### フィールド

| フィールド | 必須 | 意味 |
|---|---|---|
| `name` | はい | モデルの名前 |
| `model_path` | はい | レプリカの中でモデルがある場所 |
| `service` | モデルを提供する場合 | 以下のフィールドを含みます |
| `service.start_command` | はい | サーバーを起動するコマンド。文字列で書くとシェルで実行され、リストで書くとシェルを使わずに実行されます。 |
| `service.shell` | いいえ | 文字列で書いたコマンドに使うシェル。省略すると`/bin/bash`です。 |
| `service.port` | はい | サーバーが待ち受けるポート |
| `service.pre_start_actions` | いいえ | サーバーの起動前に、順番に実行する[アクション](#prestart-actions) |
| `service.health_check` | いいえ | 以下のフィールドを含みます。省略すると、レプリカは確認されません。 |

`health_check`の中のフィールドは次のとおりです。

| フィールド | デフォルト | 意味 |
|---|---|---|
| `path` | 必須 | 呼び出すパス。例: `/health` |
| `interval` | 10 | 確認の間隔（秒） |
| `max_retries` | 10 | 続けて失敗してもよい回数 |
| `max_wait_time` | 15 | 1回の応答を待つ時間（秒） |
| `expected_status_code` | 200 | 正常な応答のHTTPステータス |
| `initial_delay` | 60 | 起動したレプリカが最初の確認に成功するまでの猶予（秒）。成功しないと停止します。読み込みに時間のかかるモデルでは長くします。たとえば、700億パラメータ以上の言語モデルでは300にします。 |

<a id="understanding-health-check-behavior"></a>

### ヘルスチェックの動作

ユーザーのリクエストは、正常なレプリカにだけ送られます。失敗が続いたレプリカは対象から外れ、再び確認に成功すると戻ります。回復しない場合は、削除されることがあります。

![](images/health_check_app_proxy.svg)

レプリカの状態は、次のように移り変わります。

![](images/health_check_state_machine.svg)

画面に表示される状態は、リクエストの振り分けに使われる状態より遅れることがあります。

<a id="time-to-unhealthy"></a>

応答しないレプリカは、次の時間が過ぎると処理されます。

| 状況 | 時間と結果 | デフォルト |
|---|---|---|
| 一度も確認に成功していない | `initial_delay`が過ぎると停止します | 60秒 |
| それまで正常だった | `interval × (max_retries + 1)`が過ぎると異常とみなされます | 110秒 |

<a id="prestart-actions"></a>

### 起動前アクション

アクションごとに、名前を`action`に、引数を`args`に書きます。

```yaml
pre_start_actions:
  - action: mkdir
    args:
      path: /models/tmp
```

| アクション | 説明 | 引数 |
|---|---|---|
| `write_file` | ファイルを書き込みます | `filename`、`body`（内容）、`mode`（アクセス権。省略すると`644`）、`append`（`true`は追記、`false`は置き換え） |
| `write_tempfile` | `.py`で終わる一時的な名前のファイルを書き込みます | `body`、`mode`（省略すると`644`） |
| `run_command` | コマンドを実行し、出力とエラーを返します | リスト形式の`command`。例: `["python3", "-m", "http.server", "8080"]` |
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

| フィールド | 意味 |
|---|---|
| `image` | イメージの完全な名前。`architecture`と一緒に指定したときにだけ有効です。 |
| `architecture` | イメージのCPUアーキテクチャ。例: `x86_64`、`aarch64` |
| `resource_slots` | レプリカ1つあたりのリソース。`cpu`、単位を付けた`mem`、アクセラレータ（GPUの一部を使う`"cuda.shares"`や、GPU全体を使う`"cuda.device"`など）を指定します。ドットを含む名前は引用符で囲みます。 |
| `environ` | 環境変数。値はすべて文字列にする必要があるため、数値は引用符で囲みます。 |
| `resource_opts` | 共有メモリの量を指定する`shmem`などの追加オプション |

ファイルに構文エラーや型の違う値があると、そのフォルダからリビジョンを作成できません。

<a id="deployment-config-priority"></a>

### 値の優先順位

同じ値を複数の場所で設定した場合は、次の一覧で後にあるものが使われます。

1. デプロイプリセット
2. `deployment-config.yaml`
3. リビジョンを追加するときに入力した値、またはAPIで送った値

`resource_slots`、`resource_opts`、`environ`は、項目ごとに合成されます。後の場所で設定していない項目は、前の値のまま残ります。

**高度な設定モード**のフォームは、イメージ、CPU、メモリ、共有メモリの値を必ず送ります。ファイルにあるこれらの値が使われるのは、プリセットでデプロイするときだけです。

`deployment-config.yaml`がない場合は、以前の構成で使われていた`service-definition.toml`も読み込まれます。新しいフォルダでは`deployment-config.yaml`を使ってください。

<a id="uploading-model-definition-file-to-model-type-folder"></a>

## ファイルをアップロードする

1. モデルフォルダがまだない場合は、**使用モード**を**モデル**にして[作成](vfolder.md#create-storage-folder)します。
2. **データ**ページで、フォルダ名をクリックします。フォルダを探すには、**使用モード**フィルターを**モデル**に設定します。
3. フォルダの一番上の階層に[ファイルをアップロード](vfolder.md#explore-folder)します。

![](images/model_definition_file_upload.webp)

ファイルはその場で編集することもできます。WebUIのエディターには、ファイルの構造の誤りが表示されます。誤りがあるまま保存しようとすると、確認を求められます。
