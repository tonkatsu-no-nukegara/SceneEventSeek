/*!
 * SceneEventSeek.js
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2026 とんかつ
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
/*:
 * @target MZ
 * @plugindesc v0.10.32 イベントの巻き戻し・スキップ・早送り
 * @author とんかつ
 *
 * @param SeekSwitchId
 * @text シークモード用スイッチ
 * @type switch
 * @default 0
 * @desc ONでイベント停止＋UI表示、OFFで現在位置から再開。0ならキー/プラグインコマンドのみ。
 *
 * @param InputSymbol
 * @text 共有入力シンボル
 * @type string
 * @default pageup
 * @desc 短押しで巻き戻し、長押しでスキップするキーの入力名。初期値 pageup は標準の Q / PageUp。空欄でキー起動を無効化します。
 *
 * @param EnableSwitchId
 * @text 起動条件スイッチ
 * @type switch
 * @default 0
 * @desc 0なら常時起動可能。指定時は条件成立から履歴記録を開始し、シークと長押しスキップを起動できます。記録開始後は同じメインイベントの終了まで保存します。
 *
 * @param EnableSwitchState
 * @text 起動を許可する状態
 * @type select
 * @option ONの時だけ
 * @value on
 * @option OFFの時だけ
 * @value off
 * @default on
 *
 * @param FastForwardInputSymbol
 * @text 早送り入力シンボル
 * @type string
 * @default shift
 * @desc イベント中に押している間だけ早送りします。例: shift / control / 1。空欄で無効。キーコンフィグ系プラグインの割当にも追従します。
 *
 * @param FastForwardRate
 * @text 早送り倍率
 * @type number
 * @min 2
 * @max 8
 * @default 4
 * @desc 通常更新を1フレーム内で何回進めるか。4なら約4倍速。瞬時スキップとは別機能です。
 *
 * @param LongPressMode
 * @text 長押し動作
 * @type select
 * @option 瞬時スキップ（推奨・実験）
 * @value instant
 * @option EventSkip.js互換
 * @value eventSkip
 * @default instant
 * @desc instantは演出待ちを省略してロジックを高速実行。eventSkipは従来のEventSkipスイッチを使用。
 *
 * @param EventSkipSwitchId
 * @text EventSkipスイッチID
 * @type switch
 * @default 1
 * @desc 長押し動作がEventSkip.js互換の時だけ使用。EventSkip.js の skipSwitchId と同じID。
 *
 * @param SkipStatusSwitchId
 * @text イベントスキップ中スイッチ
 * @type switch
 * @default 0
 * @desc スキップ開始でON、終了でOFF。イベントなどからOFFにするとスキップを停止します。0は未使用。他の制御用と異なる番号を指定してください。
 *
 * @param SkipStartSe
 * @text スキップ開始SE
 * @type struct<SkipStartSound>
 * @default {"name":"","volume":"90","pitch":"100","pan":"0"}
 * @desc 開始時に1回だけ再生するSEです。開いてファイル名、音量、ピッチ、左右バランスを編集できます。
 *
 * @param SkipActivePicture
 * @text スキップ実行中のピクチャ
 * @type struct<SkipExecutionPicture>
 * @default {"name":"","pictureId":"0","x":"0","y":"0"}
 * @desc スキップの実行中だけ表示する画像です。開いてファイル名、ピクチャ番号、座標を編集できます。
 *
 * @param InstantSkipTimeBudget
 * @text 瞬時スキップ時間予算(ms/フレーム)
 * @type number
 * @min 1
 * @max 50
 * @default 12
 * @desc 1フレーム内でロジック高速実行に使う最大時間。大きいほど速いが一時停止が長くなります。
 *
 * @param InstantSkipMaxLoops
 * @text 瞬時スキップ最大更新回数
 * @type number
 * @min 10
 * @max 10000
 * @default 1000
 * @desc 1フレーム内の安全上限。通常は変更不要です。
 *
 * @param LongPressMs
 * @text 長押し判定時間(ms)
 * @type number
 * @min 100
 * @default 350
 * @desc この時間以上押し続けると、選択した長押し動作を開始します。
 *
 * @param SkipGuideMode
 * @text 長押し案内の表示方式
 * @type select
 * @option 表示なし
 * @value none
 * @option 標準画像
 * @value image
 * @option コモンイベント
 * @value commonEvent
 * @default none
 * @desc スキップ開始前の長押し判定中に表示する案内の方式です。
 *
 * @param SkipGuideImage
 * @text 案内の標準画像
 * @parent SkipGuideMode
 * @type file
 * @dir img/pictures/
 * @default
 * @desc 標準画像方式の案内画像。画面左上(0,0)に表示します。
 *
 * @param SkipGuideShowCommonEventId
 * @text 案内の表示用コモンイベント
 * @parent SkipGuideMode
 * @type common_event
 * @default 0
 * @desc コモンイベント方式で案内を表示するときに1回実行します。
 *
 * @param SkipGuideHideCommonEventId
 * @text 案内の消去用コモンイベント
 * @parent SkipGuideMode
 * @type common_event
 * @default 0
 * @desc コモンイベント方式で案内を消すときに1回実行します。0でも案内は消えます。
 *
 * @param SkipGuideDelayMs
 * @text 案内を表示するまでの時間(ms)
 * @parent SkipGuideMode
 * @type number
 * @min 0
 * @default 100
 * @desc キーを押してから案内画像や進捗ゲージが出るまでの時間。長押し判定時間より短く設定してください。
 *
 * @param SkipHoldGaugeEnabled
 * @text 長押し進捗ゲージ（ExtraGauge）
 * @type boolean
 * @default false
 * @desc ExtraGauge.jsが有効なとき、スキップ開始までの長押し進捗を表示します。案内画像とは独立した設定です。
 *
 * @param SkipHoldGaugeStyleId
 * @text 長押しゲージの識別子
 * @parent SkipHoldGaugeEnabled
 * @type string
 * @default sceneSeekHold
 * @desc ExtraGaugeのゲージリスト（対象シーン「外部制御」）の識別子。ない場合は中央の既定ゲージを使用します。
 *
 * @param StepRepeatDelay
 * @text 左右キー連続入力待ち
 * @type number
 * @min 1
 * @default 18
 *
 * @param StepRepeatInterval
 * @text 左右キー連続入力間隔
 * @type number
 * @min 1
 * @default 4
 *
 * @param CtrlStep
 * @text Ctrl+左右の移動量
 * @type number
 * @min 1
 * @default 10
 *
 * @param VisualSeek
 * @text 表示変化のある地点へシーク
 * @type boolean
 * @default true
 * @desc 内部履歴は維持し、バーと左右キーの停止位置を表示変化のある地点へ絞ります。falseで従来の全履歴表示。
 *
 * @param PageStep
 * @text Tab+左右の移動量
 * @type number
 * @min 1
 * @default 50
 * @desc シークUI表示中、Tab+←/→でさらに大きく移動します。
 *
 * @param MaxHistory
 * @text 最大履歴数
 * @type number
 * @min 10
 * @default 3000
 * @desc 古い履歴から破棄します。
 *
 * @param DefaultLanguage
 * @text シーク画面の言語
 * @type select
 * @option 日本語
 * @value 0
 * @option 英語
 * @value 1
 * @option 中国語（簡体字）
 * @value 2
 * @option 中国語（繁体字）
 * @value 3
 * @option 韓国語
 * @value 4
 * @default 0
 *
 * @param LanguageVariableId
 * @text 言語を切り替える変数
 * @type variable
 * @default 0
 * @desc 0番は未使用。指定した変数の値 0～4 で表示言語を切り替えます。
 *
 * @param HiddenPictureIds
 * @text UIと一緒に隠すピクチャ番号
 * @type number[]
 * @min 1
 * @default []
 * @desc シーク中にShiftを押すと隠すピクチャです。再表示すると元の表示状態に戻ります。
 *
 * @param HidePortraitSprites
 * @text ノベル立ち絵のUI非表示連携
 * @type boolean
 * @default false
 * @desc マップ画面の _spSprite ～ _spSprite4 を使用する立ち絵プラグインとの連携用です。
 *
 * @param HiddenIndicatorImages
 * @text UI非表示中の案内画像
 * @type file[]
 * @dir img/pictures/
 * @default []
 * @desc 日本語・英語・簡体字・繁体字・韓国語の順。現在の言語に画像がなければ案内を表示しません。
 *
 * @param HiddenIndicatorX
 * @text UI非表示中の案内画像 X座標
 * @type number
 * @min 0
 * @default 0
 *
 * @param HiddenIndicatorY
 * @text UI非表示中の案内画像 Y座標
 * @type number
 * @min 0
 * @default 0
 *
 * @param UiY
 * @text UI Y位置
 * @type number
 * @default -1
 * @desc -1で画面下部に自動配置。
 *
 * @param ShowDebugText
 * @text デバッグ表示
 * @type boolean
 * @default true
 *
 * @command OpenSeek
 * @text シークモード開始
 *
 * @command CloseSeek
 * @text シークモード終了
 *
 * @command ToggleSeek
 * @text シークモード切替
 *
 * @command ClearHistory
 * @text 履歴消去
 *
 * @command StopSkipWhenPictureReady
 * @text ピクチャ表示後にスキップ停止
 * @desc スキップ中だけ、条件と画像の読み込みを待って停止します。時間切れでも停止して通常再生に戻します。
 *
 * @arg VariableId
 * @text 条件変数
 * @type variable
 * @default 0
 * @desc 0の場合は変数の値を確認しません。
 *
 * @arg VariableValue
 * @text 条件変数の値
 * @type number
 * @min -99999999
 * @default 0
 *
 * @arg PictureId
 * @text ピクチャ番号
 * @type number
 * @min 1
 * @default 1
 *
 * @arg PictureNamePrefix
 * @text 画像名の先頭（任意）
 * @type string
 * @default
 * @desc 画像名がこの文字列で始まるか確認します。同じピクチャ番号の別の画像を除外できます。
 *
 * @arg ParallelCommonEventId
 * @text CG表示用の並列コモンイベント
 * @type common_event
 * @default 0
 * @desc 指定すると、待機中に対象の並列イベントに更新時間を確保します。並列起動の条件スイッチは別途ONにしてください。
 *
 * @arg TimeoutFrames
 * @text 待機の上限（フレーム）
 * @type number
 * @min 1
 * @default 120
 *
 * @help
 * マップイベントで、すでに見た場面に戻って再開できるプラグインです。
 *
 * 【初めての方へ：会話を巻き戻してみる】
 * 1. SceneEventSeek.js をプロジェクトの js/plugins/ に入れ、
 *    ツクールの「プラグイン管理」で SceneEventSeek を追加して ON にします。
 *    このままの設定で巻き戻し・早送り・スキップを使えます。
 * 2. 通常の「テストプレイ」で、会話が続くマップイベントを始めます。
 *    セリフをいくつか進めたら、Q または PageUp を短く押して離します。
 *    イベントが一時停止し、画面下に巻き戻し用のバーが出ます。
 * 3. ← で前の場面に戻り、→ で先ほど見た場面まで進めます。
 *    バーをクリックしたり、つまみをドラッグしたりしても選べます。
 * 4. 選んだ場面から遊び直すときは「決定」（標準では Enter）を押します。
 *    見返すだけなら「キャンセル」（標準では Esc）を押してください。
 *    どこまで戻していても、巻き戻し画面を開く直前の場面に戻ります。
 *
 * 【早送りとスキップの違い】
 * ・演出を見ながら速く進めたいときは、イベント中に Shift を押し続けます。
 *    初期設定は約4倍速です。キーを離すと通常の速さに戻ります。
 * ・演出を飛ばしたいときは、イベント中に Q または PageUp を長押しします。
 *    スキップは指を離しても続きます。途中で止めるには同じキーをもう一度押します。
 *    選択肢・数値入力・アイテム選択では自動で止まり、自分で入力できます。
 *
 * 【巻き戻しとスキップの起動キーを変える】
 * 「プラグイン管理」→「SceneEventSeek」→「共有入力シンボル」を開きます。
 * ここにはツクールで割り当てられている入力の名前を半角で入力します。
 * ・pageup（初期値）なら Q キーまたは PageUp キーで起動します。
 * ・例：W キーまたは PageDown キーに変えるには pagedown と入力します。
 * どちらもツクール標準の割り当てです。キーコンフィグを使っている場合は、
 * その入力名に割り当てたキーやパッドのボタンに従います。
 * 短押しと長押しのキーは一緒に変わります。早送りだけを変える場合は
 * 「早送り入力シンボル」を設定してください。
 *
 * 【EventSkip.js でスキップしたい場合】
 * 初期設定の「瞬時スキップ」は、このプラグイン単体で使えます。
 * EventSkip.js のスキップを使いたいときだけ、次の設定を行ってください。
 * 1. EventSkip.js を、そのプラグインの導入手順に従って有効にします。
 * 2. EventSkip.js の「スキップスイッチID」に、ほかの用途で使っていない
 *    スイッチを一つ選びます。
 * 3. SceneEventSeek の「長押し動作」で「EventSkip.js互換」を選び、
 *    「EventSkipスイッチID」に手順2と同じ番号を指定します。
 * これで短押しは巻き戻し、長押しは EventSkip.js によるスキップになります。
 *
 * 【巻き戻し画面のその他の操作】
 * ・Ctrl を押しながら ← / → で数段階、Tab を押しながらならさらに大きく移動します。
 * ・Shift を押すと、文章・会話UI・バーをまとめて表示／非表示にできます。
 * ・起動キーをもう一度短く押しても、選んだ場面から再開できます。
 *
 * 【履歴の記録範囲】
 * ツクールの「イベントテスト」では履歴を記録しません。通常のテストプレイや
 * ゲーム本編では、起動条件が成立したところから同じメインイベントの終了まで
 * 記録します。条件成立前の処理は対象外です。
 *
 * ・既定ではバーと件数を、保存した表示状態に変化のある地点に絞ります。
 *   スイッチ・変数などの内部履歴も、通過区間を含めて復元します。
 *   始点/終点と文章消去地点も選択可能です。
 *   パラメータ「表示変化のある地点へシーク」をOFFにすると全履歴表示へ戻せます。
 * ・強制移動ルートは実際の内部コマンド実行時にも履歴を記録します。
 *   並列イベントの変更と実行位置は、次のメイン処理・移動ルート・
 *   シーク開始・イベント終了の履歴確定時にまとめて保存します。
 * ・標準変数/スイッチ/ピクチャ/アクターと対応キャラ状態への直接代入も
 *   コマンド境界で保存します。外部ファイルや任意のグローバル変数は対象外です。
 *
 * 【表示言語】
 * UIの言語は固定するか、指定した変数で切り替えられます。
 * 変数の値は 0＝日本語、1＝英語、2＝簡体字、3＝繁体字、4＝韓国語です。
 * 範囲外の値では「シーク画面の言語」を使います。
 *
 * 【イベント早送り】
 * ・FastForwardInputSymbol（既定: shift）を押している間だけ早送りします。
 * ・FastForwardRate（既定: 4）倍ぶん、通常のScene_Map更新を進めます。
 * ・瞬時スキップと違い、ウェイト・移動・立ち絵・ピクチャ・画面演出を
 *   ゼロ化せず、通常処理を複数回進めるため「見える早送り」になります。
 * ・メッセージも同じ倍率で更新し、入力待ちでは自動送りされます。
 * ・選択肢・数値入力・アイテム選択では早送りを止めます。
 *
 * 【共有キーの長押し】
 * ・共有キー短押し：シークモード ON/OFF
 * ・共有キー長押し：LongPressMode で選択したスキップを開始
 * ・共有キーを離してもスキップ継続。スキップ中の同じキー押下で停止。
 * ・長押し案内は、判定中に表示し、キーを離すかスキップが始まると消えます。
 *   シーク画面のスキップボタンを直接押した場合は案内を出しません。
 * ・「スキップ開始SE」「スキップ実行中のピクチャ」は、長押しとシーク画面の
 *   スキップボタンのどちらから開始しても使えます。実行中のピクチャは案内画像
 *   と別に表示し、通常のピクチャや巻き戻し履歴には入りません。
 *   ピクチャ番号が0なら最前面、1以上なら指定の番号のすぐ上に重ねて表示します。
 *   番号は表示順の指定に使い、イベントコマンドのピクチャには上書きしません。
 * ・長押し進捗ゲージを有効にすると、ExtraGauge.jsの描画で進捗を表示し、満タンと
 *   同じフレームにスキップを開始します。ExtraGauge.jsを使わない場合も操作は同じです。
 *   色・サイズ・配置はExtraGaugeのゲージリストで、対象シーンが「外部制御」の
 *   ゲージを作り、識別子を「長押しゲージの識別子」と合わせて設定してください。
 * ・コモンイベント方式では表示用・消去用を独立した実行枠で1回ずつ実行します。
 *   条件分岐と「ピクチャの表示／消去」など、待機せずに終わる案内専用の処理を
 *   指定してください。案内のピクチャは専用の描画面に表示し、通常のピクチャや
 *   巻き戻し履歴には混ざりません。言語ごとの画像選択は表示用コモンイベントで
 *   行えます。表示時点のピクチャを静止画として描画します。
 * ・イベントスキップ中スイッチを設定すると、長押し／シークUIボタンからの
 *   スキップ中にONになります。「スイッチの操作」でOFFにすると通常再生へ
 *   戻ります。外部からONにしてもスキップは開始しません。早送りは対象外です。
 *   シーク、起動条件、EventSkip.js互換用には別のスイッチを使用してください。
 *
 * LongPressMode = instant（推奨・実験）
 *   EventSkip.jsを使わず、イベントのロジックだけを連続更新します。
 *   ウェイト、通常メッセージ待ち、ピクチャ移動、フェード、色調などの
 *   演出時間を極力ゼロ化し、Spriteの描画更新を追加ループでは行いません。
 *   スイッチ、変数、条件分岐、コモンイベント、画像変更などの
 *   イベントコマンド自体は実行されるため、最終状態を維持します。
 *   選択肢・数値入力・アイテム選択に到達した場合は自動停止します。
 *
 * LongPressMode = eventSkip
 *   「EventSkipスイッチID」で指定したスイッチをON/OFFします。
 *   このスイッチで実行状態の確認と解除ができます。兼用時はスキップ中スイッチを0にします。
 *   フェード画像を本家で表示する場合は、こちらの実行中ピクチャを空欄にします。
 *
 * SeekSwitchId を設定した場合は、
 * そのスイッチON/OFFでも同じ操作ができます。
 * EnableSwitchId を設定した場合は、指定したON/OFF条件を満たす間だけ
 * 共有入力・長押し・SeekSwitchIdからの起動が有効になります。
 *
 * 【現試作版で記録するもの】
 * ・イベントInterpreterの進行位置
 * ・スイッチ
 * ・変数
 * ・セルフスイッチ
 * ・ピクチャ
 * ・キャラクター/イベント/プレイヤーの主要状態
 * ・画面色調/フラッシュ/シェイク/天候
 * ・マップスクロール位置
 *
 * 状態変更API側も一部フックしているため、
 * 通常イベントコマンド以外から行われた変更も、
 * 対応APIを経由するものは履歴へ記録されます。
 *
 * 制作にChatGPTまたはCodexを使用しました。
 *
 * 【利用規約】
 * 本プラグインは MIT License で配布します。商用・非商用、成人向け作品を
 * 含め、作者への連絡なしで利用・改変・再配布（改変版の配布を含む）できます。
 * コピーまたは主要部分を配布する際は、ファイル冒頭の著作権表示と
 * ライセンス全文を残してください。本プラグインは無保証です。
 *
 * 【v0.10.32での変更】
 * ・シーク中はキャンセルで呼び出し前の位置と表示に戻ります。決定で選択位置から再開します。
 *
 * 【v0.10.31での変更】
 * ・言語変数、非表示にするピクチャ、案内画像とその位置を設定できます。
 * ・新規導入時の共有キーをMZ標準の Q / PageUp にしました。
 *
 * 【v0.10.30での変更】
 * ・スキップで閉じ始めた文章を、その後の移動中の履歴に残さないよう修正します。
 *
 * 【v0.10.29での変更】
 * ・瞬時スキップで強制移動を進める際、追従カメラも移動させて各歩の履歴に記録します。
 *
 * 【v0.10.28での変更】
 * ・シークを開くと再生中のSE・ME・BGM・BGSを停止します。
 * ・シークを閉じると選んだ地点のBGM・BGSを保存した再生位置から復元します。
 *
 * 【v0.10.5での変更】
 * ・シークUI右上にイベントスキップボタンを追加。
 * ・マウス/タッチでボタンをクリックするとスキップ開始。起動キーで停止。
 * ・押した瞬間に現在のシーク位置を確定してUIを閉じ、そのままスキップ開始。
 * ・指/マウスを離すとスキップ停止。
 * ・変数64に連動した5言語表示。
 *
 * 【v0.10.4での変更】
 * ・下部の操作説明を2段表示に変更。
 * ・1段目＝シーク操作、2段目＝起動キー長押しでイベントスキップ。
 * ・長い1行が画面幅で切れて見えなかった問題を修正。
 *
 * 【v0.10.3での変更】
 * ・シークUI下部の操作説明へ「起動キー長押し＝イベントスキップ」を追加。
 * ・変数64に連動する5言語すべてへ反映。
 *
 * 【v0.10.2での変更】
 * ・シークUIを開いている最中でも、共有の起動キーを長押しすると
 *   現在のシーク位置を確定してUIを閉じ、そのままイベントスキップを開始。
 * ・長押し後にキーを離した時は従来どおりスキップだけ停止し、
 *   シークUIを再度開き直しません。
 *
 * 【v0.10.1での変更】
 * ・シークUIを変数64の値に連動して5言語表示。
 *   0=日本語 / 1=英語 / 2=簡体字 / 3=繁体字 / 4=韓国語
 * ・シーク画面右側の「早送り」表記を削除。
 *   右方向操作は既存履歴内のRedoであり、未来早送りではないためです。
 * ・UIを開いたまま変数64が変化した場合も自動再描画。
 *
 * 【v0.10.0での変更】
 * ・イベント中に押している間だけ動作する「見える早送り」を追加。
 * ・既定は shift / 4倍速。プラグインパラメータで変更可能。
 * ・長押し瞬時スキップとは独立しており、通常更新を複数回進める方式。
 * ・選択肢/数値入力/アイテム選択では自動停止。
 *
 * 【v0.9.6での変更】
 * ・TRP_SkitMZの立ち絵状態をイベントコマンド履歴と一緒に保存/復元。
 * ・自動表示の左右配置順、表示中キャラ、発言順、ポーズ/表情などを
 *   「逆向きにコマンド実行」せず、その時点の状態へ直接戻します。
 * ・TRP_SkitMZが使用している立ち絵Game_Pictureも同時に保存/復元。
 * ・シーク停止中はTRP_SkitMZの内部updateを止め、タイマー/演出状態の
 *   勝手な進行を防止します。
 *
 * 【v0.9.5 Cleanでの変更】
 * ・ChoiceDebugのコンソール出力/JSON書き出しを停止。
 * ・PerformanceDebugは含みません。
 * ・機能仕様はv0.9.3を維持。
 *
 * 【v0.9.3での変更】
 * ・未来側シーク機能を一旦すべて撤去しました。
 * ・巻き戻し/既存履歴内Redo/BGM・BGS復元だけを残します。
 * ・future seek用の状態判定、Scene_Map特例更新、メッセージ自動送りを削除し、
 *   巻き戻し中の余計な分岐・更新負荷をなくします。
 *
 * 【v0.9.2での変更】
 * ・v0.9.0で確認済みのBGM/BGS巻き戻し処理を維持。
 * ・同期ループ式未来シークを撤去し、既存seek pauseと分離。
 * ・未来側は通常のScene_Map更新を1フレームずつ通して進行。
 * ・通常文章だけ正規のWindow_Message入力経路で自動送り。
 * ・選択肢/数値入力/アイテム選択では停止。
 * ・巻き戻し開始時は未来モードを解除し、キャラ移動復元への干渉を防止。
 *
 * 【v0.9.0での変更】
 * ・BGM/BGSの状態（曲名/音量/ピッチ/パン/再生位置）を履歴へ保存し、
 *   巻き戻し/Redo後の選択位置へ同期します。
 * ・SE/MEは巻き戻し対象にしません。
 * ・右方向へ既存履歴を使い切った後も、イベントを正規処理で先へ実行して
 *   新しい履歴を生成する「未来早送り」を追加しました。
 * ・未来早送りは選択肢/数値入力/アイテム選択の直前で停止します。
 * ・未来側で文章待ちに当たった場合は、v0.8.1と同じWindow_Messageの
 *   正規ライフサイクルを高速更新してから次のコマンドへ進みます。
 *
 * 【v0.8.1での変更】
 * ・v0.8.0の「$gameMessage.clear()を使わない」安全な構造を維持したまま、
 *   instant skip中のWindow_Message更新を同一フレーム内で追加実行します。
 * ・文章表示/終了はWindow_Message本来の処理を通すため、選択肢への遷移を壊しません。
 * ・選択肢/数値入力/アイテム選択が発生した時点で追加更新を停止します。
 * ・1フレームあたりの処理時間と反復回数に上限を設け、重くなり過ぎないようにします。
 *
 * 【v0.8.0での変更】
 * ・instant skip中に $gameMessage.clear() して待ちを強制解除する方式を廃止しました。
 * ・メッセージは通常の Window_Message 更新へ任せ、instant skip中だけ
 *   Window_Message.isTriggered() を true にして自動送りします。
 * ・これにより文章→選択肢の通常ライフサイクルを維持し、
 *   選択肢/数値入力/アイテム選択では従来どおり停止します。
 * ・通常メッセージの表示中はInterpreterだけを同一フレームで空回しせず、
 *   Scene_Mapの通常更新へ戻します。
 * ・v0.7.xのChoiceWindowデバッグログは残しています。
 *
 * 【v0.7.4での変更】
 * ・選択肢が内部では生成されているのに画面へ出ない原因を特定するため、
 *   Window_ChoiceList の状態を SceneEventSeek_ChoiceDebug.json へ記録します。
 * ・start / show / open / activate / select / processOk / processCancel を追跡します。
 * ・visible / openness / active / index / maxItems / x / y / width / height /
 *   parent / renderable / worldVisible などもログへ保存します。
 * ・選択肢データが存在する間は、ChoiceWindow の状態変化も監視します。
 *
 * 【v0.7.3での変更】
 * ・ログ上では選択肢データが正常生成されているのに画面へ表示されない問題を修正。
 * ・巻き戻し時のChoiceWindow消去で hide() を使わないよう変更しました。
 *   deactivate / close / openness=0 だけで画面から消します。
 * ・Window_ChoiceList.start() 実行時には必ず show() してから通常処理へ進み、
 *   過去にシークで非表示化された状態が残っていても確実に再表示します。
 *
 * 【v0.7.2での変更】
 * ・ログから、選択肢生成時のinstant skip停止自体は成功していることを確認。
 * ・問題は、その後まだ選択肢が表示中なのにinstant skipが再始動していたことでした。
 * ・Choice / NumberInput / ItemChoice が成立している間は、
 *   startInstantSkip / startLongPressSkip の両方からスキップ開始を拒否します。
 * ・入力待ちが成立した長押しは「消費済み」としてロックし、
 *   キーを一度離すまで同じ長押しから再始動しません。
 *
 * 【v0.7.1 Debug】
 * ・選択肢付きメッセージとinstant skipの状態遷移をJSONへ記録します。
 * ・テストプレイ時、プロジェクト直下へ
 *   SceneEventSeek_ChoiceDebug.json を出力します。
 * ・主な記録: command101/102到達、後続102検出、skip開始/終了、
 *   message wait clear前後、$gameMessageのchoices状態、Interpreter index。
 *
 * 【v0.7.0での変更】
 * ・動画確認結果に基づき、選択肢付き「文章の表示」101を
 *   instantSkipActiveそのもので検出する方式へ変更しました。
 * ・101の直後に102がある場合、101を実行する直前にinstant skipを終了します。
 *   その101と選択肢は通常のメッセージ処理で実行されるため、
 *   $gameMessage.clear() に選択肢情報を巻き込ませません。
 * ・単独の102へinstant skip中に到達した場合も、102実行前に停止します。
 * ・EventSkip.js互換モードは本家の入力待ち停止処理に任せ、
 *   SceneEventSeek側では余計な干渉をしません。
 *
 * 【v0.6.9での変更】
 * ・長押しスキップの選択肢停止判定を EventSkip.js と同じ考え方へ変更。
 * ・command101/102 の先読み・実行前停止は廃止し、
 *   $gameMessage の Choice / NumberInput / ItemChoice 成立だけを判定します。
 * ・通常更新の直後、追加高速更新の直前にも入力待ちを確認します。
 *   通常更新で選択肢が生成されたフレームでは、追加の root.update() を1回も実行しません。
 * ・高速ループ中も root.update() の前後で入力待ちを確認し、
 *   選択肢が成立した瞬間にそのフレームの高速処理を終了します。
 *
 * 【v0.6.8での変更】
 * ・MZでは「文章の表示」101が直後の選択肢102を内部で取り込むため、
 *   101ブロックの直後に102があるかを事前検出します。
 * ・長押しスキップ中に「選択肢付き101」へ到達した場合、
 *   101を実行する前にスキップを解除し、その101＋102を通常速度で処理します。
 * ・巻き戻しで履歴位置を動かした瞬間、Window_ChoiceListを
 *   deactivate / close / hide して画面上から確実に消します。
 * ・選択肢の内部状態もプレビュー切替時にクリアし、
 *   過去の選択肢が画面だけ残る問題を修正します。
 *
 * 【v0.6.6での変更】
 * ・「選択肢の表示」(102)を executeCommand() の実行直前で検出します。
 * ・instantスキップ中は、そのフレームでは102を実行せずにスキップだけ終了し、
 *   次の通常フレームで102を実行して選択肢を表示します。
 * ・EventSkip.js互換モードでは、102実行前にEventSkipスイッチをOFFにしてから
 *   そのまま通常の102処理へ進みます。
 * ・選択肢生成直後に高速ループの後続処理で消される問題を防ぎます。
 *
 * 【v0.6.5での変更】
 * ・command102へ到達しただけでは停止せず、
 *   実際に $gameMessage.isChoice() が成立した瞬間に長押しスキップを解除します。
 * ・直前メッセージ待機中など、102がまだ表示に成功していない再試行では止めません。
 * ・Scene_Map更新側にも保険を追加し、選択肢表示中にスキップ状態が残っていれば
 *   instant / EventSkip.js互換のどちらでも即解除します。
 *
 * 【v0.6.4での変更】
 * ・「選択肢の表示」(code 102)へ到達した瞬間、
 *   長押しスキップを強制解除するようにしました。
 * ・instantモードだけでなく、EventSkip.js互換モードでも
 *   EventSkip用スイッチを即OFFにします。
 * ・キーを押し続けていても、同じ長押し中には再開しません。
 *   一度キーを離してから再度長押しした場合のみスキップできます。
 *
 * 【v0.6.3での変更】
 * ・Keke_FreeCamera のズーム倍率をシークで復元した直後、
 *   Tilemap / Parallax の描画領域もその倍率へ即時同期します。
 * ・シーク中は Game_Screen.update() を停止しているため、
 *   Keke_FreeCamera の scaleMap / scaleParallax が呼ばれず、
 *   遠景の一部が描画されない問題を補正します。
 * ・Scene_TextLog 等への画面遷移による再生成に頼らず、
 *   シーク操作だけで現在のマップ画面を正しく再描画します。
 *
 * 【v0.6.2での変更】
 * ・Keke_FreeCamera の内部パラメータだけでなく、
 *   実際の画面位置 $gameMap._displayX / _displayY も履歴へ保存します。
 * ・注視対象の移行途中や、ずらし中の任意地点へ巻き戻した際、
 *   カメラの見た目の位置もその履歴地点へ直接復元します。
 * ・シーク中はKeke側の更新を止めているため、復元後の再計算には頼らず、
 *   記録済みの実表示座標をそのまま適用します。
 *
 * 【v0.6.1での変更】
 * ・シークUIを開いている間、Game_Screen.update() の時間進行を停止します。
 * ・Keke_FreeCamera のズーム/ずらし/注視アニメーションが、
 *   シークで状態を復元した直後から勝手に再進行する問題を修正します。
 * ・同時に、標準のズーム・シェイク・色調・天候・ピクチャ移動なども
 *   シーク中に勝手に進まず、選択した履歴位置で静止するようになります。
 *
 * 【v0.6.0での変更】
 * ・Keke_FreeCamera v2.0.4 のカメラ状態を履歴へ保存/復元します。
 *   ズーム、注視対象、ずらし、動作途中、スワイプ設定、保存カメラ位置、
 *   Game_Screen側のズーム進行状態を巻き戻し/早送りへ同期します。
 * ・Keke_FreeCamera のズーム除外状態(_zoomNoKe等)もキャラクター履歴へ追加。
 * ・MPP_MoveRouteEX v2.1.1 の移動ルートスクリプトを考慮し、
 *   processMoveCommand実行前にキャラクター状態を記録します。
 *   movePos / x・y直接操作 / roundX・roundY を巻き戻せます。
 *
 * 【v0.5.5での変更】
 * ・同じ「文章の表示」(101)が、同じeventId/depth/commandIndexのまま
 *   openEntryへ再入した場合は、新しい履歴を作らず同一実行として統合します。
 * ・最初の文章だけ履歴上で2回表示される問題を修正しました。
 * ・openEntryを維持したまま待機させるため、101のafterInterpreterも
 *   本当に次のコマンドへ進んだ時点の状態を記録できます。
 *
 * 【v0.5.4での変更】
 * ・「文章の表示」(code 101)が $gameMessage.isBusy() 中に再試行される場合、
 *   その失敗した再試行を新しい履歴として記録しないよう修正しました。
 * ・巻き戻し確定後、表示中の文章が閉じるまで次の101が毎フレーム再試行されても、
 *   同じセリフが大量に履歴へ増殖しなくなります。
 * ・通常再生時に同じ101が2回記録されるケースも同時に抑止します。
 *
 * 【v0.5.2での変更】
 * ・DarkPlasma_TextLog のログ履歴も SceneEventSeek のUndo/Redo対象に追加しました。
 * ・巻き戻すとテキストログもその時点の状態まで戻ります。
 * ・巻き戻し後に再生し直しても、古い未来の文章ログが残って重複しないよう修正しました。
 * ・DarkPlasma_TextLog が未導入の環境では何もせず、従来どおり動作します。
 *
 * 【v0.5.1での変更】
 * ・文章プレビューを「その位置より前の最新文章」ではなく、
 *   「現在の履歴位置そのものが文章コマンドの場合だけ」表示するよう変更しました。
 * ・文章以外の履歴位置へ巻き戻した時は、古いセリフを表示し続けず一旦消します。
 * ・一部のセリフが何十～何百ステップも履歴上に居座る問題を修正しました。
 *
 * 【v0.5.0での変更】
 * ・過去の位置でシークを確定した時、その位置より先の「古い未来」の履歴を破棄します。
 * ・巻き戻し後にイベントを再実行した場合、新しく通った経路だけが履歴として追加されます。
 * ・一度目の再生で表示した文章が、二度目の巻き戻しでも古い履歴として居座る問題を修正しました。
 * ・文章プレビューを確定した場合は、その文章エントリまでは現在の時間軸として保持します。
 *
 * 【v0.4.9での変更】
 * ・シークで表示した文章を確定した時、その101＋401を「表示済み」として扱います。
 * ・イベントInterpreterの実行位置を本文の直後まで進めるため、
 *   表示中の文章を決定キーで送ったあと同じ文章がもう一度実行される問題を修正しました。
 * ・選択肢など文章直後のコマンドは、その位置から通常どおり続行します。
 *
 * 【v0.4.8での変更】
 * ・シークUIを閉じても、選択位置の文章をそのまま表示し続けるよう変更しました。
 * ・closeSeek()でシーク用メッセージをterminateしないようにしました。
 * ・UI解除直後は文章が残り、次の通常の決定入力で文章送りできます。
 *
 * 【v0.4.7での変更】
 * ・シークUI表示中の決定キー(ok)を文章送りへ渡さないようにしました。
 * ・Space / Enter / Z / ゲームパッド決定で、現在のシーク位置を確定してUIを閉じます。
 * ・UIを閉じた同じ決定入力がメッセージへ抜けて、文章まで進んでしまう現象を防止します。
 *
 * 【v0.4.6での変更】
 * ・シーク中の文章切り替えで Window_Message.terminateMessage() を呼ばないよう変更しました。
 * ・現在のメッセージウィンドウを維持したまま、顔グラ・話者名・本文だけを差し替えます。
 * ・メッセージ拡張/立ち絵/吹き出し系プラグインが「会話終了」と誤認しにくい方式に変更しました。
 * ・シークを閉じる時だけ、シーク専用プレビューを正式に破棄します。
 *
 * 【v0.4.5での変更】
 * ・起動条件スイッチは「シークを新しく開始する時」だけ判定するよう変更しました。
 * ・シーク中に巻き戻しで起動条件スイッチがON/OFFしても、UIを強制終了しません。
 * ・シーク中は起動条件を満たしていなくても、共有入力の短押しで正常に閉じられます。
 * ・SeekSwitchIdをOFFにする明示的な終了要求は、起動条件に関係なく受け付けます。
 *
 * 【v0.4.4での変更】
 * ・シークUIを開いた瞬間に、現在表示中の文章を消さないよう修正しました。
 * ・文章プレビューは、実際に巻き戻し/早送りで位置を変更した時だけ開始します。
 * ・シーク中はSeekSwitchIdの値を毎フレーム監視して強制終了しないよう変更しました。
 * ・履歴適用/文章プレビューによる内部処理からSeekSwitchIdの開閉要求が発生しないよう保護しました。
 *
 * 【v0.4.3での変更】
 * ・物理キーコードではなく、RPGツクールMZの Input シンボルで共有入力を指定します。
 * ・Input.isPressed("0") と同じ仕組みで判定するため、キーコンフィグ系プラグインの割当変更にも追従しやすくなりました。
 * ・起動条件スイッチを追加しました。指定スイッチがONの時だけ、またはOFFの時だけ機能を許可できます。
 * ・起動条件を満たさなくなった場合、シークモード/長押しスキップは安全のため終了します。
 *
 * 【v0.4.2での変更】
 * ・シーク中に直前の「文章の表示」をプレビューするようにしました。
 * ・文章コマンド自体は再実行せず、顔グラ・話者名・本文だけを表示します。
 * ・シーク解除時にプレビューを破棄し、選択位置から本来のイベント処理を再開します。
 *
 * 【v0.4.1での変更】
 * ・実際の.jsファイル名を自動認識してプラグインパラメータを取得します。
 * ・SceneEventSeek_v0.x.x.jsなどの名前でもSeekSwitchId等が正しく反映されます。
 *
 * 【v0.4.0での変更】
 * ・履歴対象をメインイベント＋その子コモンイベントだけに限定しました。
 * ・並列イベントによる履歴3000件への暴走を防止しました。
 * ・マップ移動後は新しいマップ用の履歴へ自動リセットします。
 * ・SeekSwitchIdの変更を直接検知してシークON/OFFを予約します。
 * ・瞬時スキップでマップ全体を高速更新せず、対象Interpreterだけ進めます。
 * ・強制移動ルートは瞬時スキップ中に内部で最後まで処理します。
 *
 * 【瞬時スキップの重要な制限】
 * ・独自プラグインが独自の「待ち」を実装している場合は、そこだけ即時化できない場合があります。
 * ・動画再生、特殊なプラグイン演出、複雑な独自移動処理は個別対応が必要な場合があります。
 * ・瞬時スキップ中もコマンドの実行に合わせて履歴を記録します。
 * ・選択肢、数値入力、アイテム選択では停止し、通常入力へ戻ります。
 *
 * 【重要：試作版の制限】
 * ・マップ移動をまたぐ巻き戻しは未対応です。
 * ・音声を「鳴る前」に戻しても、一度鳴った音そのものは取り消せません。
 * ・独自プラグインが内部変数を直接書き換える場合は追跡できないことがあります。
 * ・並列コモンイベントなど複数Interpreterが同時進行する状況は保証外です。
 * ・セーブデータにはシーク履歴を保存しません。
 * ・イベント終了時、または新しいメインイベント開始時に履歴を整理します。
 *
 * この版は「方式が成立するか」を確認するための検証用です。
 */

/*~struct~SkipStartSound:
 * @param name
 * @text ファイル名称
 * @type file
 * @dir audio/se/
 * @default
 * @desc ファイルを指定するとスキップ開始時に再生します。
 *
 * @param volume
 * @text ボリューム
 * @type number
 * @min 0
 * @max 100
 * @default 90
 *
 * @param pitch
 * @text ピッチ
 * @type number
 * @min 50
 * @max 150
 * @default 100
 *
 * @param pan
 * @text 左右バランス
 * @type number
 * @min -100
 * @max 100
 * @default 0
 */

/*~struct~SkipExecutionPicture:
 * @param name
 * @text ファイル名称
 * @type file
 * @dir img/pictures/
 * @default
 * @desc ファイルを指定するとスキップ実行中だけ表示します。
 *
 * @param pictureId
 * @text ピクチャ番号
 * @type number
 * @min 0
 * @default 0
 * @desc 0は最前面。1以上は指定番号のピクチャのすぐ上に表示します。指定番号が存在しない場合は最前面です。
 *
 * @param x
 * @text X座標
 * @type number
 * @min -9999
 * @default 0
 * @desc 画面左端から画像左端までの位置です。
 *
 * @param y
 * @text Y座標
 * @type number
 * @min -9999
 * @default 0
 * @desc 画面上端から画像上端までの位置です。
 */

(() => {
    "use strict";

    // Read the actual filename used in Plugin Manager.
    // This keeps plugin parameters working even when the file is named
    // SceneEventSeek_v0.4.1.js, SceneEventSeek_Test.js, etc.
    const currentScript = document.currentScript;
    const pluginName = currentScript && currentScript.src
        ? decodeURIComponent(currentScript.src).split("/").pop().replace(/\.js$/i, "")
        : "SceneEventSeek";
    const p = PluginManager.parameters(pluginName);
    const numberParam = (raw, fallback, min = -Infinity, max = Infinity) => {
        const value = Number(raw ?? fallback);
        return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
    };
    const readFeedbackStruct = raw => {
        if (typeof raw !== "string" || !raw.trimStart().startsWith("{")) return null;
        try {
            return JSON.parse(raw);
        } catch (_) {
            return {};
        }
    };

    const SEEK_SWITCH_ID = Number(p.SeekSwitchId || 0);
    const INPUT_SYMBOL = String(p.InputSymbol ?? "pageup").trim();
    const ENABLE_SWITCH_ID = Number(p.EnableSwitchId || 0);
    const ENABLE_SWITCH_STATE = String(p.EnableSwitchState || "on");
    const FAST_FORWARD_INPUT_SYMBOL = String(p.FastForwardInputSymbol ?? "shift").trim();
    const FAST_FORWARD_RATE = Math.max(2, Math.min(8, Number(p.FastForwardRate || 4)));
    const LONG_PRESS_MODE = String(p.LongPressMode || "instant");
    const VISUAL_SEEK = String(p.VisualSeek || "true") !== "false";
    const EVENT_SKIP_SWITCH_ID = Number(p.EventSkipSwitchId || 0);
    const skipStatusSwitchParam = Number(p.SkipStatusSwitchId || 0);
    const SKIP_STATUS_SWITCH_ID = Number.isInteger(skipStatusSwitchParam) && skipStatusSwitchParam > 0 &&
        skipStatusSwitchParam !== SEEK_SWITCH_ID && skipStatusSwitchParam !== ENABLE_SWITCH_ID &&
        !(LONG_PRESS_MODE === "eventSkip" && skipStatusSwitchParam === EVENT_SKIP_SWITCH_ID)
        ? skipStatusSwitchParam : 0;
    // Accept saved flat v0.10.23 parameters until the project is migrated.
    const startSe = readFeedbackStruct(p.SkipStartSe) || {
        name: p.SkipStartSe, volume: p.SkipStartSeVolume, pitch: p.SkipStartSePitch, pan: p.SkipStartSePan
    };
    const activePicture = readFeedbackStruct(p.SkipActivePicture) || {
        name: p.SkipActivePicture, x: p.SkipActivePictureX, y: p.SkipActivePictureY
    };
    const SKIP_START_SE = {
        name: String(startSe.name || "").trim(),
        volume: numberParam(startSe.volume, 90, 0, 100),
        pitch: numberParam(startSe.pitch, 100, 50, 150),
        pan: numberParam(startSe.pan, 0, -100, 100)
    };
    const SKIP_ACTIVE_PICTURE = String(activePicture.name || "").trim();
    const SKIP_ACTIVE_PICTURE_ID = Math.floor(numberParam(activePicture.pictureId, 0, 0));
    const SKIP_ACTIVE_PICTURE_X = numberParam(activePicture.x, 0);
    const SKIP_ACTIVE_PICTURE_Y = numberParam(activePicture.y, 0);
    const SKIP_FEEDBACK_ENABLED = !!(SKIP_START_SE.name || SKIP_ACTIVE_PICTURE);
    const WAIT_MODE_SKIP_PICTURE = "sceneSeekSkipPicture";
    const INSTANT_SKIP_TIME_BUDGET = Math.max(1, Number(p.InstantSkipTimeBudget || 12));
    const INSTANT_SKIP_MAX_LOOPS = Math.max(10, Number(p.InstantSkipMaxLoops || 1000));
    const LONG_PRESS_MS = Math.max(100, Number(p.LongPressMs || 350));
    const SKIP_GUIDE_MODE = String(p.SkipGuideMode || "none");
    const SKIP_GUIDE_IMAGE = String(p.SkipGuideImage || "").trim();
    const SKIP_GUIDE_SHOW_CE = Number(p.SkipGuideShowCommonEventId || 0);
    const SKIP_GUIDE_HIDE_CE = Number(p.SkipGuideHideCommonEventId || 0);
    const SKIP_GUIDE_DELAY_MS = Math.max(0, Number(p.SkipGuideDelayMs ?? 100));
    const SKIP_GUIDE_USES_IMAGE = SKIP_GUIDE_MODE === "image" && !!SKIP_GUIDE_IMAGE;
    const SKIP_GUIDE_ENABLED = SKIP_GUIDE_USES_IMAGE || (SKIP_GUIDE_MODE === "commonEvent" && SKIP_GUIDE_SHOW_CE > 0);
    const SKIP_HOLD_GAUGE_ENABLED = String(p.SkipHoldGaugeEnabled || "false") === "true";
    const SKIP_HOLD_GAUGE_STYLE_ID = String(p.SkipHoldGaugeStyleId ?? "sceneSeekHold").trim();
    const REPEAT_DELAY = Math.max(1, Number(p.StepRepeatDelay || 18));
    const REPEAT_INTERVAL = Math.max(1, Number(p.StepRepeatInterval || 4));
    // Accept the old key when loading projects that have not migrated yet.
    const CTRL_STEP = Math.max(1, Number(p.CtrlStep || p.ShiftStep || 10));
    const TAB_STEP = Math.max(1, Number(p.PageStep || 50));

    // Physical Tab modifier for the third seek scale. Do not depend on
    // Input.keyMapper because the game's input configuration may assign Tab
    // to another symbol (or leave it unmapped).
    document.addEventListener("keydown", function(event) {
        if (event.key === "Tab" || event.keyCode === 9) {
            if (typeof SceneSeekManager !== "undefined") SceneSeekManager._physicalTabPressed = true;
            if (typeof SceneSeekManager !== "undefined" && SceneSeekManager.paused) event.preventDefault();
        }
    });
    document.addEventListener("keyup", function(event) {
        if (event.key === "Tab" || event.keyCode === 9) {
            if (typeof SceneSeekManager !== "undefined") SceneSeekManager._physicalTabPressed = false;
            if (typeof SceneSeekManager !== "undefined" && SceneSeekManager.paused) event.preventDefault();
        }
    });
    window.addEventListener("blur", function() {
        if (typeof SceneSeekManager !== "undefined") SceneSeekManager._physicalTabPressed = false;
    });
    const MAX_HISTORY = Math.max(10, Number(p.MaxHistory || 3000));
    const UI_Y_PARAM = Number(p.UiY ?? -1);
    const SHOW_DEBUG = String(p.ShowDebugText || "true") === "true";

    function arrayParam(raw) {
        try {
            const result = JSON.parse(raw || "[]");
            return Array.isArray(result) ? result : [];
        } catch (_) {
            return [];
        }
    }

    const DEFAULT_LANGUAGE = Math.floor(numberParam(p.DefaultLanguage, 0, 0, 4));
    const LANGUAGE_VARIABLE_ID = Math.floor(numberParam(p.LanguageVariableId, 0, 0));
    const HIDDEN_PICTURE_IDS = new Set(arrayParam(p.HiddenPictureIds).map(Number).filter(id => Number.isInteger(id) && id > 0));
    const HIDE_PORTRAITS = p.HidePortraitSprites === "true";
    const HIDDEN_INDICATORS = arrayParam(p.HiddenIndicatorImages);
    const INDICATOR_X = numberParam(p.HiddenIndicatorX, 0, 0);
    const INDICATOR_Y = numberParam(p.HiddenIndicatorY, 0, 0);

    const SEEK_UI_TEXTS = {
        0: {
            rewind: "◀  巻き戻し",
            help: "←/→: 1   Ctrl+←/→: 大きく移動   Tab+←/→: さらに大きく移動   バー: クリック/ドラッグ",
            helpSkip: "起動キー長押し: イベントスキップ",
            cancelButton: "キャンセル",
            skipButton: "イベントスキップ",
            instantSkip: "瞬時スキップ中"
        },
        1: {
            rewind: "◀  Rewind",
            help: "←/→: 1   Ctrl+←/→: Jump   Tab+←/→: Big jump   Bar: Click/Drag",
            helpSkip: "Hold activation key: Event skip",
            cancelButton: "Cancel",
            skipButton: "Event Skip",
            instantSkip: "Instant skip active"
        },
        2: {
            rewind: "◀  倒带",
            help: "←/→：1   Ctrl+←/→：大幅移动   Tab+←/→：更大幅移动   条：点击/拖动",
            helpSkip: "长按启动键：跳过事件",
            cancelButton: "取消",
            skipButton: "跳过事件",
            instantSkip: "正在快速跳过"
        },
        3: {
            rewind: "◀  倒帶",
            help: "←/→：1   Ctrl+←/→：大幅移動   Tab+←/→：更大幅移動   條：點擊/拖曳",
            helpSkip: "長按啟動鍵：跳過事件",
            cancelButton: "取消",
            skipButton: "跳過事件",
            instantSkip: "正在快速跳過"
        },
        4: {
            rewind: "◀  되감기",
            help: "←/→: 1   Ctrl+←/→: 크게 이동   Tab+←/→: 더 크게 이동   바: 클릭/드래그",
            helpSkip: "실행 키 길게 누르기: 이벤트 스킵",
            cancelButton: "취소",
            skipButton: "이벤트 스킵",
            instantSkip: "즉시 스킵 중"
        }
    };

    function sceneSeekLanguageId() {
        if (LANGUAGE_VARIABLE_ID && window.$gameVariables) {
            const id = Number($gameVariables.value(LANGUAGE_VARIABLE_ID));
            if (Number.isInteger(id) && id >= 0 && id <= 4) return id;
        }
        return DEFAULT_LANGUAGE;
    }

    function sceneSeekUiTexts() {
        return SEEK_UI_TEXTS[sceneSeekLanguageId()] || SEEK_UI_TEXTS[0];
    }

    const deepCopy = value => {
        // Primitive values are immutable; JsonEx round-trips here used to run
        // for every scalar property of every character at every boundary.
        if (value === null || typeof value !== "object") return value;
        try {
            return JsonEx.makeDeepCopy(value);
        } catch (e) {
            try {
                return JSON.parse(JSON.stringify(value));
            } catch (_) {
                return value;
            }
        }
    };

    const cloneArray = a => Array.isArray(a) ? a.slice() : [];
    const sameJson = (a, b) => {
        try {
            return JSON.stringify(a) === JSON.stringify(b);
        } catch (_) {
            return false;
        }
    };

    const SceneSeekManager = {
        _choiceByCallback: new WeakMap(),
        history: [],
        pointer: 0,
        openEntry: null,
        paused: false,
        requestedToggle: false,
        requestedSeekState: null,
        sharedKeyDown: false,
        sharedKeyLongTriggered: false,
        sharedKeyDownAt: 0,
        instantSkipActive: false,
        _skipLatched: false,
        fastForwardActive: false,
        _uiSkipHoldActive: false,
        applying: false,
        ui: null,
        _warning: "",
        _lastMapId: 0,
        _previewMessageActive: false,
        _previewMessageEntryIndex: -1,
        _suppressSeekSwitchRequest: false,
        _suppressOkFrames: 0,
        _rawInputIsTriggered: null,
        _seekMoved: false,
        _choiceDebugSeq: 0,
        _choiceDebugLines: [],
        _longPressBlockedUntilRelease: false,

        choiceDebugSnapshot(interpreter = null, extra = {}) {
            const msg = $gameMessage;
            const root = this.rootInterpreter ? this.rootInterpreter() : null;
            const target = interpreter || root;
            const cmd = target && target.currentCommand ? target.currentCommand() : null;
            return Object.assign({
                seq: ++this._choiceDebugSeq,
                time: new Date().toISOString(),
                action: "",
                instantSkipActive: !!this.instantSkipActive,
                sharedKeyDown: !!this.sharedKeyDown,
                sharedKeyLongTriggered: !!this.sharedKeyLongTriggered,
                longPressMode: LONG_PRESS_MODE,
                interpreter: target ? {
                    eventId: Number(target._eventId || 0),
                    depth: Number(target._depth || 0),
                    index: Number(target._index || 0),
                    waitMode: String(target._waitMode || ""),
                    waitCount: Number(target._waitCount || 0),
                    commandCode: cmd ? Number(cmd.code || 0) : null,
                    commandParameters: cmd ? deepCopy(cmd.parameters || []) : null
                } : null,
                message: msg ? {
                    busy: !!(msg.isBusy && msg.isBusy()),
                    isChoice: !!(msg.isChoice && msg.isChoice()),
                    isNumberInput: !!(msg.isNumberInput && msg.isNumberInput()),
                    isItemChoice: !!(msg.isItemChoice && msg.isItemChoice()),
                    choices: deepCopy(msg.choices ? msg.choices() : (msg._choices || [])),
                    texts: deepCopy(msg._texts || []),
                    choiceDefaultType: Number(msg._choiceDefaultType ?? -999),
                    choiceCancelType: Number(msg._choiceCancelType ?? -999)
                } : null,
                choiceWindow: (() => {
                    const win = this.choiceWindow ? this.choiceWindow() : null;
                    if (!win) return null;
                    let maxItems = null;
                    let index = null;
                    try { maxItems = win.maxItems ? Number(win.maxItems()) : null; } catch (_) {}
                    try { index = win.index ? Number(win.index()) : Number(win._index ?? -999); } catch (_) {}
                    let parentName = null;
                    try {
                        parentName = win.parent && win.parent.constructor
                            ? String(win.parent.constructor.name || "")
                            : null;
                    } catch (_) {}
                    let worldVisible = null;
                    try { worldVisible = ("worldVisible" in win) ? !!win.worldVisible : null; } catch (_) {}
                    let renderable = null;
                    try { renderable = ("renderable" in win) ? !!win.renderable : null; } catch (_) {}
                    return {
                        exists: true,
                        visible: !!win.visible,
                        openness: Number(win.openness ?? win._openness ?? -999),
                        active: !!win.active,
                        index: index,
                        maxItems: maxItems,
                        x: Number(win.x ?? 0),
                        y: Number(win.y ?? 0),
                        width: Number(win.width ?? 0),
                        height: Number(win.height ?? 0),
                        alpha: Number(win.alpha ?? 1),
                        worldAlpha: Number(win.worldAlpha ?? 1),
                        renderable: renderable,
                        worldVisible: worldVisible,
                        parentName: parentName,
                        opening: !!win._opening,
                        closing: !!win._closing
                    };
                })()
            }, extra || {});
        },

        writeChoiceDebugFile() {
            try {
                if (!Utils || !Utils.isNwjs || !Utils.isNwjs()) return;
                if (!Utils.isOptionValid || !Utils.isOptionValid("test")) return;
                if (typeof require !== "function") return;
                const fs = require("fs");
                const path = require("path");
                const base = path.dirname(process.mainModule.filename);
                const file = path.join(base, "SceneEventSeek_ChoiceDebug.json");
                fs.writeFileSync(file, JSON.stringify(this._choiceDebugLines, null, 2), "utf8");
            } catch (_) {}
        },

        debugChoice(action, interpreter = null, extra = {}) {
            // Clean build: debug logging intentionally disabled.
        },

        reset() {
            if (this.paused) this.cancelSeek();
            this._openSeekAfterCommand = false;
            this.clearMessagePreview();
            this.history.length = 0;
            this.pointer = 0;
            this.openEntry = null;
            this._warning = "";
            this._compatibilityCache = new Map();
            this._characterSnapshotCache = new WeakMap();
            this._worldCharacterSnapshot = null;
            this._worldCharacterSources = null;
            this._characterScanNeeded = true;
            this._dirtyCharacters = new Set();
            this._recordingSession = false;
            this._variableInput = null;
            this._heldPreviewTexts = null;
            this._visualStops = null;
            this._stopHistory = null;
            this._stopLast = null;
            this._visualSignatureCache = new WeakMap();
            this._recordedDisplayedMessage = null;
            this._textLogSnapshotCache = null;
            this._instantFrameDeadline = 0;
            this._lastMapId = $gameMap ? $gameMap.mapId() : 0;
            this.refreshUi();
        },

        isMainInterpreter(interpreter) {
            return $gameMap && $gameMap._interpreter === interpreter;
        },

        rootInterpreter() {
            return $gameMap ? $gameMap._interpreter : null;
        },

        interpreterRoots() {
            if (!$gameMap) return [];
            return [this.rootInterpreter(), ...$gameMap.events().map(event => event._interpreter),
                ...($gameMap._commonEvents || []).map(event => event._interpreter)].filter(Boolean);
        },

        // Include parallel chains while the main event is being recorded.
        isTrackedInterpreter(interpreter) {
            for (let current of this.interpreterRoots()) {
                while (current) {
                    if (current === interpreter) return true;
                    current = current._childInterpreter;
                }
            }
            return false;
        },

        onMapSetup(mapId) {
            const changed = this._lastMapId !== 0 && this._lastMapId !== mapId;
            this._lastMapId = mapId;
            if (changed) {
                if (this._skipGuide) this.hideSkipGuide();
                if (this._skipHoldGauge) this.hideSkipHoldGauge();
                // v0.4: crossing maps is still not rewindable, but the new map
                // starts a fresh usable history instead of permanently blocking seek.
                this.history.length = 0;
                this.pointer = 0;
                this.openEntry = null;
                this._recordingSession = false;
                this._compatibilityCache = new Map();
                this._characterSnapshotCache = new WeakMap();
                this._worldCharacterSnapshot = null;
                this._worldCharacterSources = null;
                this._characterScanNeeded = true;
                this._dirtyCharacters = new Set();
                this._visualSignatureCache = new WeakMap();
                this._warning = "";
                this.refreshUi();
            }
        },

        onMainSetup(interpreter, list) {
            if (!this.isMainInterpreter(interpreter)) return;
            if (!list || !list.length) return;
            // setup starts a new invocation even when MZ reuses the same page/list.
            if (LONG_PRESS_MODE === "instant") this.stopLongPressSkip();
            this.reset();
        },

        onMainTerminate(interpreter) {
            if (!this.isMainInterpreter(interpreter)) return;
            if (this._skipGuide) this.hideSkipGuide();
            if (this._skipHoldGauge && !this._skipHoldGauge._holdCompleted) this.hideSkipHoldGauge();
            this.finalizeOpenEntry();
            this._recordingSession = false;
            if (LONG_PRESS_MODE === "instant") this.stopLongPressSkip();
        },

        isEventTest() {
            return !!(DataManager.isEventTest && DataManager.isEventTest());
        },

        isRecordingPossible() {
            if (this.isEventTest()) return false;
            const root = this.rootInterpreter();
            if (!root || !root._list || !root._list.length) return false;
            // Gate the start, not individual commands in an active timeline.
            // CE29 can disable the permission switch before the event finishes,
            // and a resumed checkpoint must retain the rest of that timeline.
            return !!(this._recordingSession || this.isActivationAllowed());
        },

        captureInterpreter(interpreter) {
            if (!interpreter) return null;
            return {
                depth: interpreter._depth,
                mapId: interpreter._mapId,
                eventId: interpreter._eventId,
                list: interpreter._list,
                index: interpreter._index,
                branch: deepCopy(interpreter._branch || {}),
                indent: interpreter._indent,
                waitCount: interpreter._waitCount,
                waitMode: interpreter._waitMode,
                ...(interpreter._sceneSeekPictureWait ? { pictureWait: { ...interpreter._sceneSeekPictureWait } } : {}),
                comments: deepCopy(interpreter._comments || ""),
                characterId: interpreter._characterId,
                params: deepCopy(interpreter._params || []),
                child: this.captureInterpreter(interpreter._childInterpreter)
            };
        },

        restoreInterpreter(interpreter, state) {
            if (!interpreter || !state) return;
            interpreter._depth = state.depth;
            interpreter._mapId = state.mapId;
            interpreter._eventId = state.eventId;
            interpreter._list = state.list;
            interpreter._index = state.index;
            interpreter._branch = deepCopy(state.branch || {});
            interpreter._indent = state.indent;
            interpreter._waitCount = state.waitCount;
            interpreter._waitMode = state.waitMode;
            interpreter._sceneSeekPictureWait = state.pictureWait ? { ...state.pictureWait } : null;
            interpreter._comments = deepCopy(state.comments || "");
            interpreter._characterId = state.characterId;
            interpreter._params = deepCopy(state.params || []);

            if (state.child) {
                if (!interpreter._childInterpreter) {
                    interpreter._childInterpreter = new Game_Interpreter((state.depth || 0) + 1);
                }
                this.restoreInterpreter(interpreter._childInterpreter, state.child);
            } else {
                interpreter._childInterpreter = null;
            }
        },

        hasTextLogSupport() {
            return !!(
                $gameTemp &&
                typeof $gameTemp.eventTextLog === "function" &&
                $gameTemp.eventTextLog() &&
                Array.isArray($gameTemp.eventTextLog().messages)
            );
        },

        captureTextLog() {
            if (!this.hasTextLogSupport()) return null;
            try {
                const messages = $gameTemp.eventTextLog().messages;
                // DarkPlasma logs are immutable entries appended/truncated at
                // the ends. Share unchanged log snapshots across event commands.
                const cached = this._textLogSnapshotCache;
                if (cached && cached.array === messages && cached.length === messages.length &&
                    cached.first === messages[0] && cached.last === messages[messages.length - 1]) return cached.snapshot;
                const snapshot = messages.map(message => ({
                    speakerName: String(
                        message && message.speakerName !== undefined
                            ? message.speakerName
                            : message && message._speakerName !== undefined
                                ? message._speakerName
                                : ""
                    ),
                    message: String(
                        message && message.message !== undefined
                            ? message.message
                            : message && message._message !== undefined
                                ? message._message
                                : ""
                    )
                }));
                this._textLogSnapshotCache = { array: messages, length: messages.length,
                    first: messages[0], last: messages[messages.length - 1], snapshot };
                return snapshot;
            } catch (_) {
                return null;
            }
        },

        restoreTextLog(snapshot) {
            this._textLogSnapshotCache = null;
            if (!snapshot || !this.hasTextLogSupport()) return;
            try {
                const log = $gameTemp.eventTextLog();
                const restored = snapshot.map(data => {
                    if (typeof globalThis.Game_LogMessage === "function") {
                        return new globalThis.Game_LogMessage(
                            String(data.speakerName || ""),
                            String(data.message || "")
                        );
                    }
                    const speakerName = String(data.speakerName || "");
                    const message = String(data.message || "");
                    return {
                        _speakerName: speakerName,
                        _message: message,
                        get speakerName() { return this._speakerName; },
                        get message() { return this._message; },
                        text() {
                            return [this.speakerName, this.message]
                                .filter(text => text)
                                .join("\n");
                        },
                        isLogSplitter() {
                            return false;
                        }
                    };
                });

                if (Array.isArray(log._messages)) {
                    log._messages.splice(0, log._messages.length, ...restored);
                }
            } catch (_) {
                // Text-log compatibility must never break seeking.
            }
        },

        captureMessagePreview(interpreter, command) {
            if (!interpreter || !command || command.code !== 101) return null;
            const list = interpreter._list || [];
            const params = command.parameters || [];

            const lines = [];
            let i = interpreter._index + 1;
            while (i < list.length && list[i] && list[i].code === 401) {
                lines.push(String((list[i].parameters || [""])[0] ?? ""));
                i++;
            }
            return {
                faceName: String(params[0] || ""),
                faceIndex: Number(params[1] || 0),
                background: Number(params[2] || 0),
                positionType: Number(params[3] || 2),
                speakerName: String(params[4] || ""),
                lines,
                // Keep enough identity information to mark this message command
                // as already executed when the seek position is confirmed.
                interpreterDepth: Number(interpreter._depth || 0),
                eventId: Number(interpreter._eventId || 0),
                list: interpreter._list,
                commandIndex: Number(interpreter._index || 0),
                afterTextIndex: i
            };
        },

        captureDisplayedMessage() {
            const win = this.messageWindow();
            if (!win || win.openness <= 0) return null;
            // EventSkip advances the map several times before the window updates.
            // A closing window still has openness even after its message ended.
            if (win.isClosing?.() && !win.doesContinue?.()) return null;
            return this._recordedDisplayedMessage || null;
        },

        previewForEntry(entry) {
            if (!entry) return null;
            return Object.prototype.hasOwnProperty.call(entry, "displayedMessagePreview")
                ? entry.displayedMessagePreview : entry.messagePreview || null;
        },

        findPreviewMessageIndex(pointer = this.pointer) {
            const index = Math.min(pointer - 1, this.history.length - 1);
            if (index < 0) return -1;
            const entry = this.history[index];
            return this.previewForEntry(entry) ? index : -1;
        },

        findInterpreterForPreview(preview) {
            if (!preview) return null;

            let interpreter = this.rootInterpreter();
            while (interpreter) {
                const sameList = interpreter._list === preview.list;
                const sameDepth = Number(interpreter._depth || 0) === Number(preview.interpreterDepth || 0);
                const sameEvent = Number(interpreter._eventId || 0) === Number(preview.eventId || 0);

                // A common event can recursively reuse the same list at a deeper level.
                if (sameList && sameDepth && sameEvent) {
                    return interpreter;
                }
                interpreter = interpreter._childInterpreter;
            }
            return null;
        },

        commitVisiblePreviewAsExecuted() {
            if (!this._previewMessageActive || this._previewMessageEntryIndex < 0) return;

            const entry = this.history[this._previewMessageEntryIndex];
            const preview = this.previewForEntry(entry);
            if (!preview) return;

            const interpreter = this.findInterpreterForPreview(preview);
            if (!interpreter || interpreter._list !== preview.list) return;

            // The visible preview already represents command101 + its 401 text
            // lines. Move the interpreter to the first command after those lines.
            // Do not execute anything here; the still-open message window remains
            // responsible for waiting until the user advances the visible text.
            const nextIndex = Math.max(
                Number(preview.afterTextIndex || 0),
                Number(preview.commandIndex || 0) + 1
            );
            // Only the owning command can be adopted. Carried text from a
            // previous invocation of the same common event must never jump
            // ahead in the new invocation or clear its wait state.
            if (entry.messagePreview !== preview) return;
            if (interpreter._index !== preview.commandIndex && interpreter._index !== nextIndex) return;

            this.applying = true;
            try {
                interpreter._index = nextIndex;
                interpreter._waitCount = 0;
                interpreter.setWaitMode("message");
            } finally {
                this.applying = false;
            }
        },

        messageWindow() {
            const scene = SceneManager._scene;
            return scene && scene._messageWindow ? scene._messageWindow : null;
        },

        choiceWindow() {
            const scene = SceneManager._scene;
            if (!scene) return null;
            if (scene._choiceListWindow) return scene._choiceListWindow;
            const mw = scene._messageWindow;
            return mw && mw._choiceListWindow ? mw._choiceListWindow : null;
        },

        hideChoiceWindowForSeek(clearGameMessageChoice = false) {
            const scene = SceneManager._scene;
            for (const win of [scene?._numberInputWindow, scene?._eventItemWindow]) {
                if (win && (win.active || win.openness || win._opening)) {
                    win.deactivate();
                    win.close();
                    win.openness = 0;
                }
            }
            const choice = this.choiceWindow();
            if (choice) {
                try {
                    if (choice.deactivate) choice.deactivate();
                    if (choice.select) choice.select(-1);
                    if (choice.close) choice.close();
                    // Do not call hide(). RPG Maker's normal ChoiceList.start()
                    // does not always call show(), so a hidden window can remain
                    // invisible even though it is active and receiving OK input.
                    if ("openness" in choice) choice.openness = 0;
                } catch (_) {}
            }

            if (clearGameMessageChoice && $gameMessage) {
                if (Array.isArray($gameMessage._choices)) $gameMessage._choices = [];
                $gameMessage._choiceCallback = null;
                $gameMessage._choiceDefaultType = 0;
                $gameMessage._choiceCancelType = -1;
                $gameMessage._choiceBackground = 0;
                $gameMessage._choicePositionType = 2;
            }
        },

        forceFinishMessageWindow() {
            const win = this.messageWindow();
            const textLogSnapshot = this.captureTextLog();
            this._suppressSeekSwitchRequest = true;
            try {
                if (win && win.terminateMessage) win.terminateMessage();
                if ($gameMessage) $gameMessage.clear();
            } catch (_) {
                // Preview cleanup must never stop the event.
            } finally {
                // DarkPlasma_TextLog records inside terminateMessage().
                // Internal seek cleanup is not a real dialogue advance, so
                // restore the log to the state it had before cleanup.
                this.restoreTextLog(textLogSnapshot);
                this._suppressSeekSwitchRequest = false;
            }
        },

        replaceMessagePreview(preview) {
            if (!preview || !$gameMessage) return false;

            this.hideChoiceWindowForSeek(true);
            const win = this.messageWindow();
            this._suppressSeekSwitchRequest = true;
            try {
                // IMPORTANT:
                // Do not call terminateMessage() here. Many message/portrait plugins
                // treat it as the real end of a conversation and hide their UI.
                if (win) {
                    win._textState = null;
                    if ("_pauseSkip" in win) win._pauseSkip = false;
                    if ("pause" in win) win.pause = false;
                    if ("_waitCount" in win) win._waitCount = 0;
                    if ("_showFast" in win) win._showFast = false;
                    if ("_lineShowFast" in win) win._lineShowFast = false;
                }

                $gameMessage.clear();
                $gameMessage.setFaceImage(preview.faceName, preview.faceIndex);
                $gameMessage.setBackground(preview.background);
                $gameMessage.setPositionType(preview.positionType);
                if ($gameMessage.setSpeakerName) {
                    $gameMessage.setSpeakerName(preview.speakerName);
                }
                for (const line of preview.lines) {
                    $gameMessage.add(line);
                }

                if (win) {
                    // Rebuild the current page in-place. startMessage() performs
                    // escape-code conversion and name/face placement without
                    // requiring the interpreter to execute command101 again.
                    if (win.startMessage) {
                        win.startMessage();
                    }
                    if (win.open) win.open();
                    win.openness = 255;
                    if (win._nameBoxWindow) win._nameBoxWindow.openness = preview.speakerName ? 255 : 0;

                    // During seek, show the selected text immediately rather than
                    // replaying the character-by-character reveal.
                    if ("_showFast" in win) win._showFast = true;
                    if ("_lineShowFast" in win) win._lineShowFast = true;

                    // Force one message-window update so the replacement becomes
                    // visible even though the event interpreter itself is paused.
                    if (win.updateMessage) {
                        let guard = 0;
                        while (win._textState && guard++ < 10000) {
                            const continuing = win.updateMessage();
                            if (!continuing) break;
                        }
                    }
                    if ("pause" in win) win.pause = true;
                }
                return true;
            } catch (_) {
                return false;
            } finally {
                this._suppressSeekSwitchRequest = false;
            }
        },

        clearDisplayedMessageForSeek() {
            this.hideChoiceWindowForSeek(true);
            if (!$gameMessage) return;

            const win = this.messageWindow();
            this._suppressSeekSwitchRequest = true;
            try {
                // Do not terminateMessage(): message/portrait plugins may treat
                // that as a real conversation end. Just blank the current page.
                $gameMessage.clear();

                if (win) {
                    win._textState = null;
                    if ("pause" in win) win.pause = false;
                    if ("_waitCount" in win) win._waitCount = 0;
                    if ("_showFast" in win) win._showFast = false;
                    if ("_lineShowFast" in win) win._lineShowFast = false;
                    // Hide the old window immediately without running dialogue
                    // termination hooks against the restored checkpoint.
                    if (win.close) win.close();
                    win.openness = 0;
                    if (win._nameBoxWindow) {
                        if (win._nameBoxWindow.close) win._nameBoxWindow.close();
                        win._nameBoxWindow.openness = 0;
                    }
                    if (win.contents && win.contents.clear) {
                        win.contents.clear();
                    }
                }
            } catch (_) {
                // Keep seek usable even with heavily customized message windows.
            } finally {
                this._suppressSeekSwitchRequest = false;
            }
        },

        clearMessagePreview(keepVisible = false) {
            if (!this._previewMessageActive && this._previewMessageEntryIndex < 0) return;

            this._previewMessageActive = false;
            this._previewMessageEntryIndex = -1;

            if (keepVisible) {
                // Keep the seek-selected text on screen when leaving seek mode.
                // Do not terminate Window_Message and do not clear $gameMessage.
                const win = this.messageWindow();
                if (win) {
                    if ("pause" in win) win.pause = true;
                    if ("_showFast" in win) win._showFast = false;
                    if ("_lineShowFast" in win) win._lineShowFast = false;
                }
                return;
            }

            this.forceFinishMessageWindow();
        },

        refreshMessagePreview() {
            if (!this.paused || !$gameMessage) return;

            const index = this.findPreviewMessageIndex(this.pointer);
            if (index === this._previewMessageEntryIndex && this._previewMessageActive) return;

            if (index < 0) {
                // Once the pointer has actually moved, a non-message history
                // position must not keep displaying whichever dialogue happened
                // to be on screen before the seek began.
                if (this._seekMoved) {
                    this.clearDisplayedMessageForSeek();
                }
                this._previewMessageActive = false;
                this._previewMessageEntryIndex = -1;
                return;
            }

            const preview = this.previewForEntry(this.history[index]);
            if (!preview) return;

            if (this.replaceMessagePreview(preview)) {
                this._previewMessageActive = true;
                this._previewMessageEntryIndex = index;
            }
        },

        isSameOpenMessageCommand(interpreter, command) {
            if (!command || command.code !== 101) return false;
            if (!this.openEntry || !this.openEntry.messagePreview) return false;

            const preview = this.openEntry.messagePreview;
            return (
                preview.list === interpreter._list &&
                Number(preview.eventId || 0) === Number(interpreter._eventId || 0) &&
                Number(preview.interpreterDepth || 0) === Number(interpreter._depth || 0) &&
                Number(preview.commandIndex || 0) === Number(interpreter._index || 0)
            );
        },

        shouldRecordCommandAttempt(interpreter, command) {
            if (!command) return true;

            // MZ plugin-command argument display rows are editor metadata.
            // Keep them in the owning command357 entry rather than creating
            // empty history steps.
            if (command.code === 657) return false;
            if (VISUAL_SEEK && !command.route && this.openEntry && $gameMap.isEventSkip?.()) {
                // 505 contains editor copies of the route steps. The route hook
                // records actual movement. Consecutive control-flow rows share
                // a checkpoint until the next effect or input boundary.
                if (command.code === 505 || command.code === 408) return false;
                if (this.openEntry.skipFlow && this.isSkipFlowCommand(command)) return false;
            }
            // Instant skip has no visible intermediate frame for metadata,
            // branching, comments or zeroed waits. Their resulting interpreter
            // and script state still enter the next effect/end checkpoint.
            if (this.instantSkipActive && this.openEntry && !command.route &&
                [0,108,408,111,411,412,112,113,413,115,118,119,230,505].includes(command.code)) return false;

            // The first re-entry can happen before $gameMessage.isBusy() becomes
            // true. If the currently open history entry already represents this
            // exact command101, keep that entry open instead of finalizing it and
            // manufacturing a second identical message-history step.
            if (this.isSameOpenMessageCommand(interpreter, command)) {
                return false;
            }

            // RPG Maker MZ's command101 returns false while another message is
            // still busy. Game_Interpreter.executeCommand() will then retry the
            // exact same command on following frames without advancing _index.
            //
            // Those retries are NOT new executions and must not create history.
            // This is especially important after a seek-preview is confirmed:
            // the selected message remains visible, so the next command101 can
            // be polled for many frames before it is actually allowed to run.
            if ([101, 102, 103, 104].includes(command.code) && $gameMessage && $gameMessage.isBusy()) {
                return false;
            }

            return true;
        },

        isSkipFlowCommand(command) {
            if (!command || command.route) return false;
            if (command.code === 111) return command.parameters[0] !== 12;
            return [0, 108, 112, 113, 115, 118, 119, 411, 412, 413].includes(command.code);
        },

        onBeforeCommand(interpreter, routeCommand = null) {
            if (this.applying || this.paused) return;
            if (!this.isRecordingPossible()) return;
            const command = routeCommand || (interpreter.currentCommand ? interpreter.currentCommand() : null);
            let main = this.rootInterpreter();
            while (main && main !== interpreter) main = main._childInterpreter;
            // Parallel control-flow/comment polling has no effect of its own.
            // Its interpreter progress is captured with the next effect boundary.
            if (!main && (!command || command.code < 117 || command.code === 408 || command.code === 657)) return;
            if (!main && command.code === 230) return;
            if (!main) {
                // Parallel polling used to close a whole-world checkpoint every
                // frame, even during a long message wait. Accumulate its changes
                // in the open entry instead. Forced route steps still arrive via
                // the main interpreter and keep their own boundaries.
                if (this.openEntry) return;
                // Only needed when starting an entry after seek/skip finalized
                // the previous one while the main interpreter is still waiting.
                if (!this.isTrackedInterpreter(interpreter)) return;
            }

            // Check before finalizing: argument display rows belong to the open
            // plugin-command entry, and blocked command101 retries must not
            // manufacture duplicate message-history entries.
            if (!this.shouldRecordCommandAttempt(interpreter, command)) return;
            this._recordingSession = true;

            // Finalize freshly, including changes while waiting. The next entry starts
            // at this exact boundary; immutable snapshots can be shared without a cache.
            const boundary = this.finalizeOpenEntry();

            if (this.pointer < this.history.length) {
                this.history.splice(this.pointer);
            }

            const root = this.rootInterpreter();

            this.openEntry = {
                choiceBefore: this._choiceByCallback?.get($gameMessage._choiceCallback),
                variableInputBefore: ($gameMessage.isNumberInput?.() || $gameMessage.isItemChoice?.()) ? this._variableInput : null,
                beforeInterpreter: boundary ? boundary.afterInterpreter : this.captureInterpreter(root),
                afterInterpreter: null,
                code: command ? command.code : 0,
                skipFlow: VISUAL_SEEK && $gameMap.isEventSkip?.() && this.isSkipFlowCommand(command),
                eventId: interpreter._eventId || 0,
                index: interpreter._index || 0,
                route: routeCommand ? routeCommand.route : null,
                messagePreview: this.captureMessagePreview(interpreter, command),
                textLogBefore: boundary ? boundary.textLogAfter : this.captureTextLog(),
                textLogAfter: null,
                deltas: [],
                variables: new Map(),
                pictures: new Map(),
                characters: new Map(),
                // Screen is captured for every tracked command. This also catches
                // Keke_FreeCamera changes performed internally without calling
                // standard Game_Screen setters (including message control chars).
                screenBefore: boundary ? boundary.screenAfter : this.captureScreen(),
                screenAfter: null,
                mapBefore: null,
                mapAfter: null,
                // Playback position follows the audio clock even within one JS turn.
                audioBefore: this.captureAudioState(),
                audioAfter: null,
                trpSkitBefore: boundary ? boundary.trpSkitAfter : this.captureTrpSkitState(),
                trpSkitAfter: null,
                // Always snapshot the player at command boundaries. Some player
                // state changes (notably move-route transparency ON/OFF) happen
                // asynchronously while command205 is waiting, so method hooks can
                // end up associated with a later/open history entry. Boundary
                // snapshots make Undo/Redo independent of that timing.
                playerBefore: boundary ? boundary.playerAfter : this.captureCharacter($gamePlayer),
                playerAfter: null,
                compatibilityBefore: boundary ? boundary.compatibilityAfter : this.captureCompatibility(true),
                compatibilityAfter: null
            };

            // Capture standard command targets immediately, before the engine or
            // another plugin mutates them. API hooks below remain as supplemental
            // coverage for script/plugin-originated changes.
            this.registerStandardCommandTargets(interpreter, command);
            if (this.openEntry.messagePreview) this._recordedDisplayedMessage = this.openEntry.messagePreview;
        },

        registerStandardCommandTargets(interpreter, command) {
            if (!interpreter || !command || !this.openEntry) return;

            const params = command.parameters || [];
            if (command.code === 214 && interpreter.character) {
                const character = interpreter.character(0);
                if (character) this.registerCharacter(character);
            }

            // Track Change Variables (122) directly at the interpreter level.
            // This is intentionally independent of the Game_Variables.setValue hook:
            // another plugin may replace setValue after SceneEventSeek is loaded, and
            // in that case delta-only tracking can miss a variable change.
            if (command.code === 122 && $gameVariables) {
                const startId = Number(params[0] || 0);
                const endId = Number(params[1] || startId);
                if (startId > 0 && endId >= startId) {
                    for (let variableId = startId; variableId <= endId; variableId++) {
                        this.registerVariable(variableId);
                    }
                }
            }

            // Track standard picture commands directly at the interpreter level.
            // This does not rely on Game_Screen method wrappers, so picture history
            // remains correct even when another plugin replaces those methods after
            // SceneEventSeek has been loaded.
            if (command.code >= 231 && command.code <= 235) {
                const pictureId = Number(params[0] || 0);
                if (pictureId > 0) this.registerPicture(pictureId);
            }

            // The same principle applies to Set Movement Route (205). Plugins such
            // as MPP_MoveRouteEX can replace/extend movement methods, so capture the
            // target character before command205 executes instead of depending only
            // on forceMoveRoute/processMoveCommand hooks.
            if (command.code === 205 && interpreter.character) {
                try {
                    const character = interpreter.character(Number(params[0] || 0));
                    if (character) this.registerCharacter(character);
                } catch (_) {}
            }

            // Change Transparency (211) changes the player directly. Capture the
            // player at command level as well, so redo does not depend on the
            // current implementation/load order of Game_CharacterBase.setTransparent.
            // This is especially important after rewinding across a movement route
            // that made the player transparent and then seeking forward again.
            if (command.code === 211 && $gamePlayer) {
                this.registerCharacter($gamePlayer);
            }

            // CharacterGraphicExtend_PriorityCommand changes _customPriority
            // through a plugin command (357), so capture its target explicitly.
            // This keeps priority Undo/Redo correct regardless of plugin load order.
            if (command.code === 357 && params[0] === "CharacterGraphicExtend_PriorityCommand") {
                const commandName = String(params[1] || "");
                const args = params[3] || {};
                if (commandName === "setPriority" || commandName === "resetPriority") {
                    let character = null;
                    const target = String(args.target || "this");
                    if (target === "player") {
                        character = $gamePlayer;
                    } else if (target === "event") {
                        character = $gameMap ? $gameMap.event(Number(args.eventId || 1)) : null;
                    } else if (interpreter.eventId && interpreter.eventId() > 0) {
                        character = $gameMap ? $gameMap.event(interpreter.eventId()) : null;
                    }
                    if (character) this.registerCharacter(character);
                }
            }
        },

        finalizeOpenEntry() {
            if (this.isEventTest()) { this.openEntry = null; return null; }
            const entry = this.openEntry;
            if (!entry) return;

            const root = this.rootInterpreter();
            entry.afterInterpreter = this.captureInterpreter(root);
            entry.choiceAfter = this._choiceByCallback?.get($gameMessage._choiceCallback) || entry.openedChoice;
            entry.variableInputAfter = entry.openedVariableInput ||
                (($gameMessage.isNumberInput?.() || $gameMessage.isItemChoice?.()) ? this._variableInput : null);
            entry.textLogAfter = this.captureTextLog();

            for (const [key, rec] of entry.pictures.entries()) {
                rec.after = this.capturePicture(rec.id);
            }
            for (const [key, rec] of entry.characters.entries()) {
                rec.after = this.captureCharacter(rec.character);
                delete rec.character;
            }
            if (entry.screenBefore) {
                entry.screenAfter = this.captureScreen();
            }
            if (entry.mapBefore) {
                entry.mapAfter = this.captureMapView();
            }
            entry.audioAfter = this.captureAudioState();
            entry.trpSkitAfter = this.captureTrpSkitState();
            entry.playerAfter = this.captureCharacter($gamePlayer);
            for (const rec of entry.variables.values()) {
                rec.after = deepCopy($gameVariables ? $gameVariables.value(rec.id) : 0);
            }

            entry.displayedMessagePreview = this.captureDisplayedMessage() || entry.messagePreview || null;
            entry.compatibilityAfter = this.captureCompatibility(true);
            entry.visualChange = this.entryHasVisualChange(entry);
            this.history.push(entry);
            this.pointer = this.history.length;
            this.openEntry = null;

            if (this.history.length > MAX_HISTORY) {
                const removeCount = this.history.length - MAX_HISTORY;
                this.history.splice(0, removeCount);
                this.pointer = Math.max(0, this.pointer - removeCount);
            }

            this.refreshUi();
            return entry;
        },

        addDelta(delta) {
            if (this.applying || this.paused || !this.openEntry) return;
            this.openEntry.deltas.push(delta);
        },

        registerVariable(id) {
            if (this.applying || this.paused || !this.openEntry || !$gameVariables) return;
            const variableId = Number(id || 0);
            if (variableId <= 0 || this.openEntry.variables.has(variableId)) return;
            this.openEntry.variables.set(variableId, {
                id: variableId,
                before: deepCopy($gameVariables.value(variableId)),
                after: null
            });
        },

        restoreVariable(id, value) {
            if (!$gameVariables) return;
            const variableId = Number(id || 0);
            if (variableId <= 0) return;
            // Use the engine API while `applying` is true, so the existing hook does
            // not create a new history delta during Undo/Redo.
            $gameVariables.setValue(variableId, deepCopy(value));
        },

        registerPicture(id) {
            if (this.applying || this.paused || !this.openEntry || !$gameScreen) return;
            const realId = $gameScreen.realPictureId ? $gameScreen.realPictureId(id) : id;
            const key = String(realId);
            if (!this.openEntry.pictures.has(key)) {
                this.openEntry.pictures.set(key, {
                    id,
                    before: this.capturePicture(id),
                    after: null
                });
            }
        },

        capturePicture(id) {
            if (!$gameScreen) return null;
            const realId = $gameScreen.realPictureId ? $gameScreen.realPictureId(id) : id;
            const picture = $gameScreen._pictures ? $gameScreen._pictures[realId] : null;
            return picture ? this.sharedSnapshot("picture:" + realId, picture) : null;
        },

        restorePicture(id, snapshot) {
            if (!$gameScreen || !$gameScreen._pictures) return;
            const realId = $gameScreen.realPictureId ? $gameScreen.realPictureId(id) : id;
            $gameScreen._pictures[realId] = snapshot ? deepCopy(snapshot) : null;
        },

        characterKey(character) {
            if (!character) return null;
            if ($gamePlayer && character === $gamePlayer) return "player";
            if (character instanceof Game_Event) return "event:" + character.eventId();
            if ($gamePlayer && $gamePlayer.followers) {
                const fs = $gamePlayer.followers()._data || [];
                const fi = fs.indexOf(character);
                if (fi >= 0) return "follower:" + fi;
            }
            return null;
        },

        registerCharacter(character) {
            if (this.applying || this.paused || !this.openEntry || !character) return;
            this.markCharacterDirty(character);
            const key = this.characterKey(character);
            if (!key) return;
            if (!this.openEntry.characters.has(key)) {
                this.openEntry.characters.set(key, {
                    key,
                    character,
                    before: this.captureCharacter(character),
                    after: null
                });
            }
        },

        markCharacterDirty(character) {
            if (this.applying || this.paused || !this.openEntry) return;
            if (!this._dirtyCharacters) this._dirtyCharacters = new Set();
            this._dirtyCharacters.add(character);
        },

        noteCommandEffects(command, route = false) {
            if (!this.openEntry || !command) return;
            // Arbitrary scripts/plugin commands may directly mutate any event,
            // including nested layer/route data, bypassing the setter hooks.
            const code = command.code;
            const params = command.parameters || [];
            if (route ? code === 45 : (code === 355 || code === 356 || code === 357 || code === 655 ||
                (code === 111 && params[0] === 12) || (code === 122 && params[3] === 4))) {
                this._characterScanNeeded = true;
            }
        },

        resolveCharacter(key) {
            if (!$gameMap) return null;
            if (key === "player") return $gamePlayer;
            if (key.startsWith("event:")) {
                return $gameMap.event(Number(key.split(":")[1]));
            }
            if (key.startsWith("follower:") && $gamePlayer && $gamePlayer.followers) {
                const i = Number(key.split(":")[1]);
                return $gamePlayer.followers()._data[i] || null;
            }
            return null;
        },

        captureCharacter(ch) {
            if (!ch) return null;
            const props = this._characterStateKeys || (this._characterStateKeys = [
                "_x","_y","_realX","_realY","_moveSpeed","_moveFrequency",
                "_experimentalFreeWalk","_freeWalkAlignment",
                "_opacity","_blendMode","_direction","_pattern","_priorityType",
                "_tileId","_characterName","_characterIndex","_isObjectCharacter",
                "_walkAnime","_stepAnime","_directionFix","_through","_transparent",
                "_bushDepth","_animationId","_balloonId","_animationPlaying",
                "_balloonPlaying","_stopCount","_jumpCount","_jumpPeak",
                // Route scripts can change the event's resting pattern directly.
                // Restore the animation phase and route wait together with it so
                // resetPattern()/route resumption cannot use future state.
                "_originalPattern","_originalDirection","_animationCount","_waitCount",
                "_erased","_layerZ",
                "_movementSuccess","_moveRouteForcing","_moveRouteIndex",
                "_originalMoveRouteIndex",
                // PixelWalk renders these offsets independently of tile coordinates.
                // The active motion also carries the elapsed frame needed on resume.
                "_rmesPixelX","_rmesPixelY","_rmesPixelMotion",
                // Keke_FreeCamera
                "_zoomNoKe","_zoomNoScaleKe",
                // CharacterGraphicExtend / CharacterGraphicExtend_PriorityCommand
                // These are visual/gameplay-facing character states that live
                // outside the standard RPG Maker character properties.
                "_customResource","_graphicColumns","_graphicRows",
                "_additionalX","_additionalY","_customPriority",
                "_scaleX","_scaleY","_tileBlockWidth","_tileBlockHeight",
                "_angle","_originX","_originY","_absoluteX","_absoluteY",
                "_customTilesetId","_graphicHue","_tone","_trimRect",
                "_graphicDynamic",
                // CharacterSpriteLayers: includes hidden/empty state and offsets.
                "_cslLayers", "_moveRoute", "_originalMoveRoute"
            ]);
            if (!this._characterSnapshotCache) this._characterSnapshotCache = new WeakMap();
            const previous = this._characterSnapshotCache.get(ch);
            const out = this.snapshotProperties(ch, props, previous);
            this._characterSnapshotCache.set(ch, out);
            // Animation/stop counters must resume exactly, but do not require
            // sorting and serializing the same visual state again and again.
            const visual = previous && this._visualSignatureCache && this._visualSignatureCache.get(previous);
            if (out !== previous && visual && "character" in visual &&
                props.every(key => out[key] === previous[key] || !this.isVisualCharacterProperty(key))) {
                this._visualSignatureCache.set(out, { character: visual.character });
            }
            return out;
        },

        restoreCharacter(key, snapshot) {
            const ch = this.resolveCharacter(key);
            if (!ch || !snapshot) return;
            if (key === "player" && !("_freeWalkAlignment" in snapshot)) ch._freeWalkAlignment = null;
            for (const prop of Object.keys(snapshot)) {
                ch[prop] = deepCopy(snapshot[prop]);
            }
            if (ch.refreshBushDepth) ch.refreshBushDepth();
        },

        cameraCharacterRef(ch) {
            if (!ch) return null;
            const key = this.characterKey(ch);
            if (key) return { type: "character", key };
            if (typeof ch._realX === "number" || typeof ch._realY === "number") {
                return {
                    type: "point",
                    realX: Number(ch._realX || 0),
                    realY: Number(ch._realY || 0)
                };
            }
            return null;
        },

        resolveCameraCharacterRef(ref) {
            if (!ref) return null;
            if (ref.type === "character") return this.resolveCharacter(ref.key);
            if (ref.type === "point") {
                return { _realX: Number(ref.realX || 0), _realY: Number(ref.realY || 0) };
            }
            return null;
        },

        captureKekeCamera() {
            if (!$gameScreen) return null;
            const p = $gameScreen._cameraParamKe;
            const plain = {};
            for (const key of Object.keys(p || {})) {
                if (key === "chara" || key === "preChara") continue;
                plain[key] = deepCopy(p[key]);
            }
            plain.__seekCharaRef = this.cameraCharacterRef(p && p.chara);
            plain.__seekPreCharaRef = this.cameraCharacterRef(p && p.preChara);

            let save = null;
            if ($gameScreen._cameraSaveKe) {
                const s = $gameScreen._cameraSaveKe;
                save = {};
                for (const key of Object.keys(s)) {
                    if (key === "chara") continue;
                    save[key] = deepCopy(s[key]);
                }
                save.__seekCharaRef = this.cameraCharacterRef(s.chara);
            }

            return {
                param: p ? plain : null,
                save,
                zoomX: $gameScreen._zoomX,
                zoomY: $gameScreen._zoomY,
                zoomScale: $gameScreen._zoomScale,
                zoomScaleTarget: $gameScreen._zoomScaleTarget,
                zoomDuration: $gameScreen._zoomDuration,

                // Keke_FreeCamera ultimately moves the map camera by writing
                // Game_Map's display position. The internal camera parameters
                // alone are not enough to reconstruct an in-between frame.
                displayX: $gameMap ? $gameMap._displayX : null,
                displayY: $gameMap ? $gameMap._displayY : null
            };
        },

        refreshKekeCameraVisuals() {
            const scene = SceneManager._scene;
            const spriteset = scene && scene._spriteset;
            if (!spriteset || !$gameScreen) return;

            const scale = Math.max(Number($gameScreen.zoomScale ? $gameScreen.zoomScale() : $gameScreen._zoomScale) || 1, 0.1);

            // Keke_FreeCamera normally performs these size corrections from
            // updateCameraChange() -> scaleMap()/scaleParallax(). During seek,
            // Game_Screen.update() is intentionally frozen, so perform only the
            // visual synchronization here without advancing camera time.
            const tilemap = spriteset._tilemap;
            if (tilemap && tilemap.parent && !($gameMap && $gameMap._useUltraMode7)) {
                const margin = Number(tilemap._margin || 0);
                tilemap.width = Math.ceil(Graphics.width / scale) + margin * 2;
                tilemap.height = Math.floor(Graphics.height / scale) + margin * 2;
                if (tilemap.refresh) tilemap.refresh();
            }

            const parallax = spriteset._parallax;
            if (parallax && (!$gameScreen._noZoomSaveKe)) {
                // Match Keke_FreeCamera's scaleParallax(), including its 2x
                // safety area. Sprite.move updates the underlying TilingSprite
                // geometry immediately, so no scene transition is required.
                parallax.move(
                    parallax.x,
                    parallax.y,
                    Graphics.width / scale * 2,
                    Graphics.height / scale * 2
                );
                if (parallax._refresh) parallax._refresh();
            }
        },

        restoreKekeCamera(snapshot) {
            if (!$gameScreen) return;
            if (!snapshot) {
                if ($gameScreen._cameraParamKe) $gameScreen._cameraParamKe = null;
                return;
            }

            const src = snapshot.param || {};
            const p = {};
            for (const key of Object.keys(src)) {
                if (key === "__seekCharaRef" || key === "__seekPreCharaRef") continue;
                p[key] = deepCopy(src[key]);
            }
            p.chara = this.resolveCameraCharacterRef(src.__seekCharaRef) || $gamePlayer;
            p.preChara = this.resolveCameraCharacterRef(src.__seekPreCharaRef);
            $gameScreen._cameraParamKe = snapshot.param ? p : null;

            if (snapshot.save) {
                const ss = snapshot.save;
                const save = {};
                for (const key of Object.keys(ss)) {
                    if (key === "__seekCharaRef") continue;
                    save[key] = deepCopy(ss[key]);
                }
                save.chara = this.resolveCameraCharacterRef(ss.__seekCharaRef);
                $gameScreen._cameraSaveKe = save;
            } else {
                $gameScreen._cameraSaveKe = null;
            }

            $gameScreen._zoomX = snapshot.zoomX;
            $gameScreen._zoomY = snapshot.zoomY;
            $gameScreen._zoomScale = snapshot.zoomScale;
            $gameScreen._zoomScaleTarget = snapshot.zoomScaleTarget;
            $gameScreen._zoomDuration = snapshot.zoomDuration;

            // This is an already-resolved viewport, not a new camera request.
            // setDisplayPos would re-clamp/re-wrap it using current zoom/plugin
            // state and may also rewrite parallax/swipe offsets.
            if ($gameMap && snapshot.displayX != null && snapshot.displayY != null) {
                $gameMap._displayX = snapshot.displayX;
                $gameMap._displayY = snapshot.displayY;
            }

            // Camera parameters and viewport are now restored, but Keke's
            // per-frame visual sizing code is paused while seeking. Synchronize
            // Tilemap/Parallax geometry immediately to the restored zoom scale.
            this.refreshKekeCameraVisuals();
        },

        registerScreen() {
            if (this.applying || this.paused || !this.openEntry || !$gameScreen) return;
            if (!this.openEntry.screenBefore) {
                this.openEntry.screenBefore = this.captureScreen();
            }
        },

        captureScreen() {
            if (!$gameScreen) return null;
            return {
                brightness: $gameScreen._brightness,
                fadeOutDuration: $gameScreen._fadeOutDuration,
                fadeInDuration: $gameScreen._fadeInDuration,
                tone: deepCopy($gameScreen._tone),
                toneTarget: deepCopy($gameScreen._toneTarget),
                toneDuration: $gameScreen._toneDuration,
                flashColor: deepCopy($gameScreen._flashColor),
                flashDuration: $gameScreen._flashDuration,
                shakePower: $gameScreen._shakePower,
                shakeSpeed: $gameScreen._shakeSpeed,
                shakeDuration: $gameScreen._shakeDuration,
                shakeDirection: $gameScreen._shakeDirection,
                shake: $gameScreen._shake,
                weatherType: $gameScreen._weatherType,
                weatherPower: $gameScreen._weatherPower,
                weatherPowerTarget: $gameScreen._weatherPowerTarget,
                weatherDuration: $gameScreen._weatherDuration,
                kekeCamera: this.captureKekeCamera()
            };
        },

        restoreScreen(snapshot) {
            if (!$gameScreen || !snapshot) return;
            $gameScreen._brightness = snapshot.brightness;
            $gameScreen._fadeOutDuration = snapshot.fadeOutDuration;
            $gameScreen._fadeInDuration = snapshot.fadeInDuration;
            $gameScreen._tone = deepCopy(snapshot.tone);
            $gameScreen._toneTarget = deepCopy(snapshot.toneTarget);
            $gameScreen._toneDuration = snapshot.toneDuration;
            $gameScreen._flashColor = deepCopy(snapshot.flashColor);
            $gameScreen._flashDuration = snapshot.flashDuration;
            $gameScreen._shakePower = snapshot.shakePower;
            $gameScreen._shakeSpeed = snapshot.shakeSpeed;
            $gameScreen._shakeDuration = snapshot.shakeDuration;
            $gameScreen._shakeDirection = snapshot.shakeDirection;
            $gameScreen._shake = snapshot.shake;
            $gameScreen._weatherType = snapshot.weatherType;
            $gameScreen._weatherPower = snapshot.weatherPower;
            $gameScreen._weatherPowerTarget = snapshot.weatherPowerTarget;
            $gameScreen._weatherDuration = snapshot.weatherDuration;
            this.restoreKekeCamera(snapshot.kekeCamera);
        },

        registerMapView() {
            if (this.applying || this.paused || !this.openEntry || !$gameMap) return;
            if (!this.openEntry.mapBefore) this.openEntry.mapBefore = this.captureMapView();
        },

        captureMapView() {
            if (!$gameMap) return null;
            return {
                displayX: $gameMap._displayX,
                displayY: $gameMap._displayY,
                scrollDirection: $gameMap._scrollDirection,
                scrollRest: $gameMap._scrollRest,
                scrollSpeed: $gameMap._scrollSpeed
            };
        },

        restoreMapView(snapshot) {
            if (!$gameMap || !snapshot) return;
            $gameMap._displayX = snapshot.displayX;
            $gameMap._displayY = snapshot.displayY;
            $gameMap._scrollDirection = snapshot.scrollDirection;
            $gameMap._scrollRest = snapshot.scrollRest;
            $gameMap._scrollSpeed = snapshot.scrollSpeed;
        },

        applyDelta(delta, useNew) {
            const value = deepCopy(useNew ? delta.newValue : delta.oldValue);
            switch (delta.type) {
                case "switch":
                    $gameSwitches._data[delta.id] = value;
                    $gameSwitches.onChange();
                    break;
                case "variable":
                    $gameVariables._data[delta.id] = value;
                    $gameVariables.onChange();
                    break;
                case "selfSwitch":
                    if (value) {
                        $gameSelfSwitches._data[delta.key] = true;
                    } else {
                        delete $gameSelfSwitches._data[delta.key];
                    }
                    $gameSelfSwitches.onChange();
                    break;
            }
        },

        hasTrpSkitSupport() {
            return typeof $gameSkit !== "undefined" && !!$gameSkit;
        },

        captureTrpSkitState() {
            if (!this.hasTrpSkitSupport()) return null;
            try {
                const pictures = {};
                if ($gameScreen && Array.isArray($gameScreen._pictures)) {
                    for (let i = 0; i < $gameScreen._pictures.length; i++) {
                        const picture = $gameScreen._pictures[i];
                        if (picture && picture._skitActorName !== undefined) {
                            pictures[String(i)] = this.sharedSnapshot("picture:" + i, picture);
                        }
                    }
                }
                return {
                    skit: this.sharedSnapshot("trpSkit", $gameSkit),
                    pictures: pictures
                };
            } catch (_) {
                return null;
            }
        },

        restoreTrpSkitState(snapshot) {
            if (!snapshot || !this.hasTrpSkitSupport()) return;
            try {
                const restored = deepCopy(snapshot.skit);
                if (restored) {
                    // Keep the original global object identity, but replace its state.
                    for (const key of Object.keys($gameSkit)) {
                        delete $gameSkit[key];
                    }
                    for (const key of Object.keys(restored)) {
                        $gameSkit[key] = restored[key];
                    }
                }

                if ($gameScreen && Array.isArray($gameScreen._pictures)) {
                    // Remove only TRP_SkitMZ bust pictures currently present.
                    for (let i = 0; i < $gameScreen._pictures.length; i++) {
                        const picture = $gameScreen._pictures[i];
                        if (picture && picture._skitActorName !== undefined) {
                            $gameScreen._pictures[i] = null;
                        }
                    }
                    const pictures = snapshot.pictures || {};
                    for (const key of Object.keys(pictures)) {
                        $gameScreen._pictures[Number(key)] = deepCopy(pictures[key]);
                    }
                }
            } catch (_) {}
        },

        sharedSnapshot(key, value) {
            if (!this._compatibilityCache) this._compatibilityCache = new Map();
            const snapshot = this.snapshotValue(value, this._compatibilityCache.get(key));
            this._compatibilityCache.set(key, snapshot);
            return snapshot;
        },

        snapshotValue(value, previous, depth = 0) {
            if (value === null || typeof value !== "object" || value === previous) return value;
            // Match JsonEx's supported acyclic game-state objects. Unusual
            // plugin values retain the previous deep-copy fallback behavior.
            if (depth > 90) return deepCopy(value);
            const tag = Object.prototype.toString.call(value);
            if (tag !== "[object Object]" && tag !== "[object Array]") return deepCopy(value);
            const proto = Object.getPrototypeOf(value);
            const array = Array.isArray(value);
            const compatible = previous && typeof previous === "object" &&
                (array ? Array.isArray(previous) : Object.getPrototypeOf(previous) === proto);
            const keys = Object.keys(value);
            const oldKeys = compatible ? Object.keys(previous) : [];
            let out = compatible ? previous : (array ? new Array(value.length) : Object.create(proto));
            const copy = () => {
                if (out === previous) out = Object.assign(array ? new Array(value.length) : Object.create(proto), previous);
            };
            if (compatible && (keys.length !== oldKeys.length || (array && value.length !== previous.length))) copy();
            for (const key of keys) {
                const hadKey = compatible && Object.prototype.hasOwnProperty.call(previous, key);
                const next = this.snapshotValue(value[key], hadKey ? previous[key] : undefined, depth + 1);
                if (!hadKey || !Object.is(next, previous[key])) {
                    copy();
                    out[key] = next;
                }
            }
            if (out !== previous) {
                for (const key of oldKeys) if (!Object.prototype.hasOwnProperty.call(value, key)) delete out[key];
                if (array) out.length = value.length;
            }
            return out;
        },

        snapshotProperties(object, keys, previous) {
            let out = previous || {};
            for (const key of keys) {
                const value = object[key];
                const old = previous && previous[key];
                const next = value !== null && typeof value === "object" ? this.snapshotValue(value, old) : value;
                if (!previous || (next !== old && !(next !== next && old !== old))) {
                    if (out === previous) out = { ...previous };
                    out[key] = next;
                }
            }
            return out;
        },

        captureWorldCharacters(events, incremental) {
            const characters = [$gamePlayer, ...events, ...$gamePlayer.followers()._data].filter(Boolean);
            const previous = this._worldCharacterSnapshot;
            const sources = this._worldCharacterSources;
            const frame = typeof Graphics !== "undefined" ? Graphics.frameCount : undefined;
            const scan = !incremental || !previous || this._characterScanNeeded ||
                frame === undefined || this._worldCharacterFrame !== frame;
            let out = previous && previous.length === characters.length ? previous : [];
            for (let i = 0; i < characters.length; i++) {
                const old = previous && previous[i];
                const sameSource = sources && sources[i] === characters[i];
                const key = sameSource && old ? old[0] : this.characterKey(characters[i]);
                const dirty = this._dirtyCharacters && this._dirtyCharacters.has(characters[i]);
                const snapshot = scan || !old || !sameSource || dirty
                    ? this.captureCharacter(characters[i]) : old[1];
                if (!old || old[0] !== key || old[1] !== snapshot || out !== previous) {
                    if (out === previous) out = previous.slice();
                    out[i] = old && old[0] === key && old[1] === snapshot ? old : [key, snapshot];
                }
            }
            this._worldCharacterSnapshot = out;
            this._worldCharacterSources = characters;
            this._worldCharacterFrame = frame;
            this._characterScanNeeded = false;
            if (this._dirtyCharacters) this._dirtyCharacters.clear();
            return out;
        },

        captureParallelInterpreters(events = $gameMap.events()) {
            return {
                events: events.map(event => [event.eventId(), this.captureInterpreter(event._interpreter)]),
                common: ($gameMap._commonEvents || []).map(event =>
                    [event._commonEventId, this.captureInterpreter(event._interpreter)])
            };
        },

        restoreParallelInterpreters(state) {
            if (!state) return;
            const restore = (owner, snapshot) => {
                if (!owner) return;
                if (!snapshot) { owner._interpreter = null; return; }
                if (!owner._interpreter) owner._interpreter = new Game_Interpreter(snapshot.depth);
                this.restoreInterpreter(owner._interpreter, snapshot);
            };
            for (const [id, snapshot] of state.events) restore($gameMap.event(id), snapshot);
            for (const [id, snapshot] of state.common) {
                restore(($gameMap._commonEvents || []).find(event => event._commonEventId === id), snapshot);
            }
        },

        captureBalloons() {
            const sprites = SceneManager._scene?._spriteset?._balloonSprites;
            const queue = $gameTemp._balloonQueue;
            if (!sprites?.length && !queue?.length) return null;
            // Targets belong to the current map. Keep their identity without copying game objects.
            return {
                pending: (queue || []).map(request => ({ ...request })),
                active: (sprites || []).map(sprite => ({
                    request: { target: sprite.targetObject, balloonId: sprite._balloonId,
                        offsetX: sprite._offsetX, offsetY: sprite._offsetY, scaleX: sprite.scale.x, scaleY: sprite.scale.y },
                    duration: sprite._duration
                }))
            };
        },

        restoreBalloons(state) {
            const spriteset = SceneManager._scene?._spriteset;
            if (!spriteset?._balloonSprites) return;
            // removeBalloon can clear the target's playing flag. Restore character
            // checkpoints after this, so the interpreter and the sprite agree.
            if (spriteset._balloonSprites.length) spriteset.removeAllBalloons();
            $gameTemp._balloonQueue = state ? state.pending.map(request => ({ ...request })) : [];
            for (const { request, duration } of state?.active || []) {
                const count = spriteset._balloonSprites.length;
                spriteset.createBalloon(request);
                const sprite = spriteset._balloonSprites[count];
                if (sprite) {
                    sprite._duration = duration;
                    sprite.updatePosition();
                    if (duration > 0) sprite.updateFrame();
                }
            }
        },

        captureCompatibility(incremental = false) {
            const pick = (object, keys) => Object.fromEntries(keys.map(key => [key, deepCopy(object[key])]));
            const events = $gameMap.events();
            const systemKeys = Object.keys($gameSystem).filter(key =>
                /^_LL_StandingPicture|^_StandingPicture|^_(listenerEvent|bgmSource|bgsSource|bgsSources|adjustRouteSe|adjustAnimationSe)$/.test(key));
            systemKeys.push("_menuEnabled", "_saveEnabled", "_savedBgm");
            const screenKeys = Object.keys($gameScreen).filter(key => /^(dText|_dText)/.test(key));
            const scene = SceneManager._scene;
            const sprites = ["_spSprite", "_spSprite2", "_spSprite3", "_spSprite4"].map(key => {
                const sprite = scene && scene[key];
                return sprite ? { key, bitmap: sprite.bitmap,
                    props: pick(sprite, ["x", "y", "opacity", "rotation", "visible", "opening", "closing"]),
                    scale: [sprite.scale.x, sprite.scale.y],
                    blend: sprite.getBlendColor ? sprite.getBlendColor() : null } : null;
            });
            return {
                world: {
                    timer: this.sharedSnapshot("timer", $gameTimer),
                    balloons: this.captureBalloons(),
                    switches: this.sharedSnapshot("switches", $gameSwitches._data),
                    variables: this.sharedSnapshot("variables", $gameVariables._data),
                    selfSwitches: this.sharedSnapshot("selfSwitches", $gameSelfSwitches._data),
                    pictures: this.sharedSnapshot("pictures", $gameScreen._pictures),
                    actorStates: this.sharedSnapshot("actorStates", $gameActors._data),
                    characters: this.captureWorldCharacters(events, incremental),
                    parallel: this.captureParallelInterpreters(events)
                },
                actors: $dataActors.map((data, id) => {
                    if (!data) return null;
                    const actor = $gameActors._data[id];
                    return actor ? pick(actor, ["_characterName", "_characterIndex", "_faceName", "_faceIndex", "_battlerName"]) : {
                        _characterName: data.characterName, _characterIndex: data.characterIndex,
                        _faceName: data.faceName, _faceIndex: data.faceIndex, _battlerName: data.battlerName
                    };
                }),
                party: pick($gameParty, ["_gold", "_items", "_weapons", "_armors", "_actors"]),
                erased: events.map(event => [event.eventId(), !!event._erased]),
                map: pick($gameMap, ["_tilesetId", "_parallaxName", "_parallaxZero", "_parallaxLoopX", "_parallaxLoopY", "_parallaxSx", "_parallaxSy", "_parallaxX", "_parallaxY"]),
                system: pick($gameSystem, systemKeys), screen: pick($gameScreen, screenKeys),
                font: FontManager._urls["rmmz-mainfont"], sprites
            };
        },

        restoreCompatibility(state) {
            if (!state) return;
            // The next recording may branch from this historical state while
            // the cache still describes the abandoned future in this frame.
            this._characterScanNeeded = true;
            const replace = (object, snapshot, pattern) => {
                if (pattern) for (const key of Object.keys(object)) if (pattern.test(key) && !(key in snapshot)) delete object[key];
                for (const key of Object.keys(snapshot)) object[key] = deepCopy(snapshot[key]);
            };
            if (state.world) {
                // Restore the saved frames and running/pause flags without firing
                // start, stop or expiry callbacks belonging to another time.
                if (state.world.timer) replace($gameTimer, state.world.timer, /./);
                // Direct script writes bypass setValue()/picture hooks. Restore
                // the checkpoint too, preserving seek-control switches.
                const seekSwitch = $gameSwitches._data[SEEK_SWITCH_ID];
                const skipSwitch = $gameSwitches._data[EVENT_SKIP_SWITCH_ID];
                const skipStatusSwitch = $gameSwitches._data[SKIP_STATUS_SWITCH_ID];
                $gameSwitches._data = deepCopy(state.world.switches);
                if (SEEK_SWITCH_ID > 0) $gameSwitches._data[SEEK_SWITCH_ID] = seekSwitch;
                if (EVENT_SKIP_SWITCH_ID > 0) $gameSwitches._data[EVENT_SKIP_SWITCH_ID] = skipSwitch;
                if (SKIP_STATUS_SWITCH_ID > 0) $gameSwitches._data[SKIP_STATUS_SWITCH_ID] = skipStatusSwitch;
                $gameVariables._data = deepCopy(state.world.variables);
                $gameSelfSwitches._data = deepCopy(state.world.selfSwitches);
                $gameScreen._pictures = deepCopy(state.world.pictures);
                $gameActors._data = deepCopy(state.world.actorStates);
            }
            state.actors.forEach((snapshot, id) => {
                if (snapshot && $gameActors._data[id]) replace($gameActors._data[id], snapshot);
            });
            replace($gameParty, state.party);
            replace($gameSystem, state.system, /^_LL_StandingPicture|^_StandingPicture|^_(listenerEvent|bgmSource|bgsSource|bgsSources|adjustRouteSe|adjustAnimationSe)$/);
            replace($gameScreen, state.screen, /^(dText|_dText)/);
            replace($gameMap, state.map);
            for (const [id, erased] of state.erased) {
                const event = $gameMap.event(id);
                if (event) event._erased = erased;
            }
            // Re-evaluate pages after switches/variables and erased flags are back.
            $gameMap.refresh();
            $gamePlayer.refresh();
            if (state.world) {
                this.restoreBalloons(state.world.balloons);
                for (const [key, snapshot] of state.world.characters) this.restoreCharacter(key, snapshot);
                this.restoreParallelInterpreters(state.world.parallel);
                $gameMap.refreshTileEvents();
            }
            const scene = SceneManager._scene;
            for (const saved of state.sprites) {
                const sprite = saved && scene && scene[saved.key];
                if (!sprite) continue;
                sprite.bitmap = saved.bitmap;
                replace(sprite, saved.props);
                sprite.scale.set(...saved.scale);
                if (saved.blend) sprite.setBlendColor(saved.blend);
            }
            if (state.font && FontManager._urls["rmmz-mainfont"] !== state.font) {
                FontManager._states["rmmz-mainfont"] = null;
                FontManager.startLoading("rmmz-mainfont", state.font);
                this._seekFontPending = true;
            }
        },

        captureAudioState() {
            const capture = (kind) => {
                const current = kind === "bgm"
                    ? (AudioManager._currentBgm || null)
                    : (AudioManager._currentBgs || null);
                if (!current || !current.name) return null;
                let pos = 0;
                try {
                    const buffer = kind === "bgm" ? AudioManager._bgmBuffer : AudioManager._bgsBuffer;
                    if (kind === "bgm" && AudioManager._meBuffer) pos = Number(current.pos || 0);
                    else if (buffer && buffer.seek) pos = Number(buffer.seek() || 0);
                    else pos = Number(current.pos || 0);
                } catch (_) {
                    pos = Number(current.pos || 0);
                }
                return {
                    name: String(current.name || ""),
                    volume: Number(current.volume ?? 90),
                    pitch: Number(current.pitch ?? 100),
                    pan: Number(current.pan ?? 0),
                    pos: Math.max(0, pos)
                };
            };
            const result = { bgm: capture("bgm"), bgs: capture("bgs") };
            if (AudioManager.saveBgs && Array.isArray(AudioManager._currentAllBgs)) {
                result.bgsLines = deepCopy(AudioManager.saveBgs());
                result.bgsLine = $gameSystem._bgsLine;
                result.bgsFade = [$gameSystem._bgsFadeForPlayingSe, $gameSystem._bgsFadeTime];
            }
            return result;
        },

        stopSeekAudio() {
            // Stopping ME first would make MZ resume the old BGM.
            AudioManager.stopBgm?.();
            AudioManager.stopBgs?.();
            AudioManager.stopMe?.();
            AudioManager.stopSe?.();
            for (const buffer of AudioManager._staticBuffers || []) buffer.stop();

            // ParallelBgs can queue SE while it lowers the BGS volume.
            if (Array.isArray(AudioManager._delaySeStack)) {
                AudioManager._delaySeStack.length = 0;
                AudioManager._bgsFading = false;
                AudioManager._bgsFadeCounter = 0;
            }
        },

        restoreAudioState(state) {
            if (!state) return;
            if (state.bgm?.name) AudioManager.playBgm(state.bgm, state.bgm.pos);
            if (Object.prototype.hasOwnProperty.call(state, "bgsLines")) {
                if (state.bgsLines) AudioManager.replayBgs(deepCopy(state.bgsLines));
                $gameSystem.setBgsLine(state.bgsLine || 1);
                if (state.bgsFade) $gameSystem.setBgsFadeForSe(...state.bgsFade);
            } else if (state.bgs?.name) {
                AudioManager.playBgs(state.bgs, state.bgs.pos);
            }
        },

        syncAudioToPointer() {
            if (this.history.length === 0) return;
            const state = this.pointer <= 0
                ? this.history[0].audioBefore
                : this.history[this.pointer - 1].audioAfter;
            if (!state) return;
            if (this.paused) {
                this._seekAudioState = state;
            } else {
                this.stopSeekAudio();
                this.restoreAudioState(state);
            }
        },

        applyEntry(entry, forward) {
            if (!entry) return;
            this.applying = true;
            try {
                if (forward) {
                    for (const delta of entry.deltas) this.applyDelta(delta, true);
                    for (const rec of entry.variables.values()) this.restoreVariable(rec.id, rec.after);
                    for (const rec of entry.pictures.values()) this.restorePicture(rec.id, rec.after);
                    for (const rec of entry.characters.values()) this.restoreCharacter(rec.key, rec.after);
                    if (entry.playerAfter) this.restoreCharacter("player", entry.playerAfter);
                    this.restoreTrpSkitState(entry.trpSkitAfter);
                    if (entry.screenAfter && !this._batchSeeking) this.restoreScreen(entry.screenAfter);
                    if (entry.mapAfter) this.restoreMapView(entry.mapAfter);
                    this.restoreTextLog(entry.textLogAfter);
                    this.restoreInterpreter(this.rootInterpreter(), entry.afterInterpreter);
                } else {
                    if (entry.mapBefore) this.restoreMapView(entry.mapBefore);
                    if (entry.screenBefore && !this._batchSeeking) this.restoreScreen(entry.screenBefore);
                    const chars = Array.from(entry.characters.values()).reverse();
                    for (const rec of chars) this.restoreCharacter(rec.key, rec.before);
                    if (entry.playerBefore) this.restoreCharacter("player", entry.playerBefore);
                    const pics = Array.from(entry.pictures.values()).reverse();
                    for (const rec of pics) this.restorePicture(rec.id, rec.before);
                    this.restoreTrpSkitState(entry.trpSkitBefore);
                    for (let i = entry.deltas.length - 1; i >= 0; i--) {
                        this.applyDelta(entry.deltas[i], false);
                    }
                    const vars = Array.from(entry.variables.values()).reverse();
                    for (const rec of vars) this.restoreVariable(rec.id, rec.before);
                    this.restoreTextLog(entry.textLogBefore);
                    this.restoreInterpreter(this.rootInterpreter(), entry.beforeInterpreter);
                }
                if (!this._batchSeeking) this.restoreCompatibility(forward ? entry.compatibilityAfter : entry.compatibilityBefore);
                // Page/player refresh may reset graphics/routes; enforce the
                // exact recorded character states after derived state refresh.
                for (const rec of entry.characters.values()) this.restoreCharacter(rec.key, forward ? rec.after : rec.before);
                const player = forward ? entry.playerAfter : entry.playerBefore;
                if (player) this.restoreCharacter("player", player);
            } finally {
                this.applying = false;
            }
        },

        seekTo(target) {
            this.finalizeOpenEntry();
            target = Math.max(0, Math.min(this.history.length, Math.round(target)));
            if (target === this.pointer) return;

            this.hideChoiceWindowForSeek(true);
            this._seekMoved = true;

            this._batchSeeking = true;
            try {
                while (this.pointer > target) {
                    const entry = this.history[this.pointer - 1];
                    this.applyEntry(entry, false);
                    this.pointer--;
                }
                while (this.pointer < target) {
                    const entry = this.history[this.pointer];
                    this.applyEntry(entry, true);
                    this.pointer++;
                }
            } finally {
                this._batchSeeking = false;
            }
            // Expensive checkpoint refresh/font/image work is done once per
            // seek, rather than once per skipped internal history entry.
            const selected = this.pointer > 0 ? this.history[this.pointer - 1] : this.history[0];
            const checkpoint = selected && (this.pointer > 0 ? selected.compatibilityAfter : selected.compatibilityBefore);
            const wasApplying = this.applying;
            this.applying = true;
            try {
                this.restoreCompatibility(checkpoint);
                // Camera targets refer to characters restored by the checkpoint.
                // Apply the final screen/viewport after page/player refresh, once.
                const screen = selected && (this.pointer > 0 ? selected.screenAfter : selected.screenBefore);
                if (screen) this.restoreScreen(screen);
            } finally {
                this.applying = wasApplying;
            }
            this._recordedDisplayedMessage = this.previewForEntry(this.history[this.pointer - 1]);

            this.syncAudioToPointer();
            this.refreshUi();
            this.refreshMessagePreview();
        },

        visualState(value, kind) {
            if (!value) return value;
            const result = {};
            for (const key of Object.keys(value).sort()) {
                // JsonEx adds this class tag while restoring an engine object.
                if (key === "@") continue;
                // Ignore execution progress/targets: these change without a
                // visible change and remain fully available in internal history.
                if (kind === "character" && !this.isVisualCharacterProperty(key)) continue;
                // PixelWalk treats an uninitialized offset and zero identically.
                if ((key === "_rmesPixelX" || key === "_rmesPixelY") && !value[key]) continue;
                if (kind === "picture" && /(?:Target|Duration|duration|_rotationSpeed|_angleTarget)/.test(key)) continue;
                result[key] = value[key];
            }
            return result;
        },

        isVisualCharacterProperty(key) {
            if (key === "_rmesPixelMotion") return false;
            return !/^(?:_moveRoute|_original|_waitCount$|_animationCount$|_stopCount$|_jumpCount$|_jumpPeak$|_movementSuccess$|_animationId$|_balloonId$|_animationPlaying$|_balloonPlaying$|_moveSpeed$|_moveFrequency$|_walkAnime$|_stepAnime$|_directionFix$|_through$)/.test(key);
        },

        visualSignature(value, kind) {
            if (!value) return "null";
            if (!this._visualSignatureCache) this._visualSignatureCache = new WeakMap();
            let cached = this._visualSignatureCache.get(value);
            if (!cached) { cached = {}; this._visualSignatureCache.set(value, cached); }
            if (!(kind in cached)) cached[kind] = JSON.stringify(this.visualState(value, kind));
            return cached[kind];
        },

        entryHasVisualChange(entry) {
            if (entry.messagePreview || entry.openedChoice || entry.openedVariableInput) return true;
            if (entry.code === 124 && entry.compatibilityBefore?.world?.timer !== entry.compatibilityAfter?.world?.timer) return true;
            const different = (a, b) => {
                if (a === b) return false;
                try { return JSON.stringify(a) !== JSON.stringify(b); }
                catch (_) { return true; }
            };
            const previous = this.history[this.history.length - 1];
            if (this.previewForEntry(previous) !== this.previewForEntry(entry)) return true;
            const worldBefore = entry.compatibilityBefore && entry.compatibilityBefore.world;
            const worldAfter = entry.compatibilityAfter && entry.compatibilityAfter.world;
            if (worldBefore && worldAfter) {
                if (worldBefore.pictures !== worldAfter.pictures) {
                    const length = Math.max(worldBefore.pictures.length, worldAfter.pictures.length);
                    for (let i = 0; i < length; i++) {
                        if (this.visualSignature(worldBefore.pictures[i], "picture") !== this.visualSignature(worldAfter.pictures[i], "picture")) return true;
                    }
                }
                if (worldBefore.characters.length !== worldAfter.characters.length) return true;
                for (let i = 0; i < worldBefore.characters.length; i++) {
                    const [key, before] = worldBefore.characters[i];
                    const [afterKey, after] = worldAfter.characters[i];
                    if (key !== afterKey) return true;
                    if (before !== after && this.visualSignature(before, "character") !== this.visualSignature(after, "character")) return true;
                }
            }
            const compatibility = state => state && {
                actors: state.actors, partyMembers: state.party._actors,
                erased: state.erased, map: state.map,
                // Audio sources and LL animation counters are internal state.
                // LL's rendered position/opacity/image changes are checked below.
                standingPicture: [state.system._StandingPictureDisabled, state.system._StandingPictureTone],
                font: state.font,
                sprites: state.sprites.map(sprite => sprite && {
                    key: sprite.key, props: sprite.props, scale: sprite.scale, blend: sprite.blend
                })
            };
            if (different(compatibility(entry.compatibilityBefore), compatibility(entry.compatibilityAfter))) return true;
            // Switch/variable deltas stay in internal history but do not create
            // stops by themselves. Stop only when recorded visual state changes.
            for (const rec of entry.characters.values()) {
                if (rec.before !== rec.after && this.visualSignature(rec.before, "character") !== this.visualSignature(rec.after, "character")) return true;
            }
            if (entry.playerBefore !== entry.playerAfter && this.visualSignature(entry.playerBefore, "character") !== this.visualSignature(entry.playerAfter, "character")) return true;
            for (const rec of entry.pictures.values()) {
                if (rec.before !== rec.after && this.visualSignature(rec.before, "picture") !== this.visualSignature(rec.after, "picture")) return true;
            }
            const screen = state => state && [state.brightness, state.tone, state.flashColor,
                state.shake, state.weatherType, state.weatherPower,
                state.kekeCamera && [state.kekeCamera.zoomX, state.kekeCamera.zoomY,
                    state.kekeCamera.zoomScale, state.kekeCamera.displayX, state.kekeCamera.displayY]];
            if (different(screen(entry.screenBefore), screen(entry.screenAfter))) return true;
            const map = state => state && [state.displayX, state.displayY];
            if (different(map(entry.mapBefore), map(entry.mapAfter))) return true;
            const skit = state => state && Object.keys(state.pictures || {}).sort().map(key =>
                [key, this.visualState(state.pictures[key], "picture")]);
            return different(skit(entry.trpSkitBefore), skit(entry.trpSkitAfter));
        },

        seekStops() {
            const history = this.history;
            const last = history[history.length - 1];
            if (this._stopHistory === history && this._stopLength === history.length && this._stopLast === last) return this._visualStops;
            const stops = [0];
            const visualOnly = VISUAL_SEEK;
            for (let i = 0; i < history.length; i++) {
                if (!visualOnly || history[i].visualChange) stops.push(i + 1);
            }
            if (stops[stops.length - 1] !== history.length) stops.push(history.length);
            this._stopHistory = history;
            this._stopLength = history.length;
            this._stopLast = last;
            this._visualStops = stops;
            return stops;
        },

        seekStopIndex(pointer = this.pointer) {
            const stops = this.seekStops();
            let low = 0, high = stops.length;
            while (low < high) {
                const middle = (low + high) >>> 1;
                if (stops[middle] <= pointer) low = middle + 1;
                else high = middle;
            }
            return Math.max(0, low - 1);
        },

        step(delta) {
            delta = Math.round(delta || 0);
            if (delta === 0) return;
            this.finalizeOpenEntry();
            const stops = this.seekStops();
            let index = this.seekStopIndex();
            if (delta < 0 && stops[index] < this.pointer) index++;
            index = Math.max(0, Math.min(stops.length - 1, index + delta));
            this.seekTo(stops[index]);
        },

        requestToggle() {
            this.requestedToggle = true;
        },

        switchValue() {
            return SEEK_SWITCH_ID > 0 && $gameSwitches
                ? !!$gameSwitches.value(SEEK_SWITCH_ID)
                : this.paused;
        },

        setSwitchValue(value) {
            if (SEEK_SWITCH_ID > 0 && $gameSwitches) {
                this.applying = true;
                this._suppressSeekSwitchRequest = true;
                try {
                    $gameSwitches.setValue(SEEK_SWITCH_ID, !!value);
                } finally {
                    this._suppressSeekSwitchRequest = false;
                    this.applying = false;
                }
            }
        },

        captureSeekOrigin() {
            const scene = SceneManager._scene;
            const windows = {};
            for (const key of ["_messageWindow", "_nameBoxWindow", "_choiceListWindow", "_numberInputWindow", "_eventItemWindow", "_goldWindow"]) {
                const win = scene?.[key];
                if (!win) continue;
                const props = {};
                for (const prop of ["x", "y", "width", "height", "active", "visible", "openness", "_opening", "_closing",
                    "pause", "_showFast", "_lineShowFast", "_pauseSkip", "_waitCount", "_background", "_positionType",
                    "_speakerName", "_faceBitmap", "_textState", "_number", "_maxDigits", "_index"]) {
                    if (prop in win) props[prop] = prop === "_textState" ? deepCopy(win[prop]) : win[prop];
                }
                const bitmap = win.contents;
                let pixels = null, font = null;
                if (bitmap && (win.openness || win._opening || win._textState)) {
                    // An open window can have empty contents during a CG transition.
                    if (bitmap.width > 0 && bitmap.height > 0) {
                        const source = bitmap.canvas;
                        pixels = document.createElement("canvas");
                        pixels.width = source.width;
                        pixels.height = source.height;
                        pixels.getContext("2d").drawImage(source, 0, 0);
                    }
                    font = {};
                    for (const k of ["fontFace", "fontSize", "fontBold", "fontItalic", "textColor", "outlineColor", "outlineWidth"]) font[k] = bitmap[k];
                }
                windows[key] = { props, pixels, font };
            }
            // Choice callbacks close over the interpreter that created them.
            const children = [];
            for (let ip = this.rootInterpreter(); ip; ip = ip._childInterpreter) children.push(ip);
            return {
                pointer: this.pointer, interpreter: this.captureInterpreter(this.rootInterpreter()), children,
                compatibility: this.captureCompatibility(), screen: this.captureScreen(), map: this.captureMapView(),
                skit: this.captureTrpSkitState(), log: this.captureTextLog(), audio: this._seekAudioState,
                message: Object.fromEntries(Object.entries($gameMessage).map(([key, value]) => [key, deepCopy(value)])),
                displayed: this._recordedDisplayedMessage, windows,
                holdingPreview: !!this._heldPreviewTexts && this._heldPreviewTexts === $gameMessage._texts
            };
        },

        restoreSeekOrigin(origin) {
            this.restoreCompatibility(origin.compatibility);
            this.restoreTrpSkitState(origin.skit);
            this.restoreScreen(origin.screen);
            this.restoreMapView(origin.map);
            this.restoreTextLog(origin.log);
            origin.children.forEach((ip, i) => { ip._childInterpreter = origin.children[i + 1] || null; });
            this.restoreInterpreter(this.rootInterpreter(), origin.interpreter);
            this.pointer = origin.pointer;
            this._recordedDisplayedMessage = origin.displayed;
            $gameMessage.clear();
            Object.assign($gameMessage, origin.message);
            this._heldPreviewTexts = origin.holdingPreview ? $gameMessage._texts : null;
            for (const [key, { props, pixels, font }] of Object.entries(origin.windows)) {
                const win = SceneManager._scene[key];
                if (!win) continue;
                win.move(props.x, props.y, props.width, props.height);
                if (key === "_choiceListWindow" && origin.message._choices?.length) win.refresh();
                if (key === "_eventItemWindow" && origin.message._itemChoiceVariableId > 0) win.refresh();
                if ("_index" in props) win.select(props._index);
                Object.assign(win, props);
                if (font && win.contents) {
                    const b = win.contents;
                    Object.assign(b, font);
                    if (!pixels) {
                        if (b.width && b.height) b.clear();
                        continue;
                    }
                    if (b.width !== pixels.width || b.height !== pixels.height) b.resize(pixels.width, pixels.height);
                    b.clear();
                    b.context.drawImage(pixels, 0, 0);
                    b.baseTexture.update();
                }
            }
        },

        cancelSeek() {
            if (!this.paused) return;
            const origin = this._seekOrigin;
            this._seekUiHidden = false;
            this.restoreSeekUiRendering();
            if (origin && this._seekMoved) {
                this.applying = true;
                try { this.restoreSeekOrigin(origin); }
                finally { this.applying = false; }
            }
            this._previewMessageActive = false;
            this._previewMessageEntryIndex = -1;
            this.requestedToggle = false;
            this.requestedSeekState = null;
            if (this.sharedKeyDown || (INPUT_SYMBOL && Input.isPressed(INPUT_SYMBOL))) {
                this.sharedKeyDown = true;
                this.sharedKeyLongTriggered = true;
            }
            if (this._skipGuide) this.hideSkipGuide();
            if (this._skipHoldGauge) this.hideSkipHoldGauge();
            this.finishSeek(origin?.audio || this._seekAudioState);
        },

        openSeek() {
            if (this.isEventTest() || this.paused) return;
            if (!this.isActivationAllowed()) return;
            if (!this.isRecordingPossible() && this.history.length === 0) return;
            if (this._executingCommandCount) {
                // The opening command itself must not be replayed after cancel.
                this._openSeekAfterCommand = true;
                return;
            }
            if (this._skipLatched) this.stopLongPressSkip();
            this.finalizeOpenEntry();
            this._seekAudioState = this.captureAudioState();
            this._seekOrigin = this.captureSeekOrigin();
            this.paused = true;
            this.stopSeekAudio();
            this.setSwitchValue(true);
            this._warning = "";
            // Keep the currently displayed real message untouched.
            // A seek-only preview is created only after the pointer actually moves.
            this._previewMessageActive = false;
            this._previewMessageEntryIndex = -1;
            this._seekMoved = false;
            this.refreshUi();
        },

        discardFutureHistoryAfterSeek() {
            if (this.pointer >= this.history.length) return;

            // If the selected state is represented by a visible message preview,
            // that message is being adopted as the current real state on close.
            // Keep its entry, but discard everything after it.
            let keepCount = this.pointer;
            if (this._previewMessageActive && this._previewMessageEntryIndex >= 0) {
                keepCount = Math.max(keepCount, this._previewMessageEntryIndex + 1);
            }

            keepCount = Math.max(0, Math.min(keepCount, this.history.length));

            if (keepCount < this.history.length) {
                this.history.splice(keepCount);
            }
            this.pointer = this.history.length;

            // The old open entry belongs to the abandoned future as well.
            this.openEntry = null;
        },

        resumeMessageInput(input) {
            let ip = input.owner._interpreter;
            while (ip && ip._depth < input.depth) ip = ip._childInterpreter;
            if (!ip || ip._list !== input.list || ip._index !== input.index + 1) return;
            const command = ip._list[input.index];
            ip._indent = command.indent;
            if (command.code === 103 || command.code === 104) {
                this.restoreVariable(command.parameters[0], input.initialValue);
                if (command.code === 103) ip.setupNumInput(command.parameters);
                else ip.setupItemChoice(command.parameters);
                this._variableInput = input;
            } else {
                ip.setupChoices(command.parameters);
                this._choiceByCallback.set($gameMessage._choiceCallback, input);
            }
            ip.setWaitMode("message");
            const win = this.messageWindow();
            if (win) {
                win.pause = false;
                win.startInput();
            }
        },

        closeSeek() {
            if (!this.paused) return;
            const originalMessage = this._seekOrigin?.message;
            if (this._seekMoved && this.pointer === this._seekOrigin?.pointer &&
                (originalMessage?._choices?.length || originalMessage?._numInputVariableId > 0 ||
                    originalMessage?._itemChoiceVariableId > 0)) {
                this.cancelSeek();
                return;
            }
            const entry = this.pointer ? this.history[this.pointer - 1] : this.history[0];
            const input = this._seekMoved && (this.pointer
                ? entry?.choiceAfter || entry?.variableInputAfter : entry?.choiceBefore || entry?.variableInputBefore);
            this._seekUiHidden = false;
            this.restoreSeekUiRendering();

            // If the selected seek position is represented by a message preview,
            // the player is already looking at that message. Mark its 101/401
            // block as executed before discarding preview bookkeeping, otherwise
            // the interpreter would run the exact same message again after it closes.
            this.commitVisiblePreviewAsExecuted();
            // A later checkpoint can still display an earlier line, even after
            // its child interpreter returned. Preserve the root's route/wait state
            // and release it when MZ clears this particular message.
            if (this._previewMessageActive && !input && $gameMessage.hasText()) {
                this._heldPreviewTexts = $gameMessage._texts;
            }

            // Committing a past seek position creates a new timeline.
            // Everything that originally happened after the selected position
            // is redo/future history and must not remain available on the next seek.
            this.discardFutureHistoryAfterSeek();

            // Keep the currently selected message visible.
            // The seek UI disappears, but the text remains until the player
            // performs the next normal message-advance input.
            this.clearMessagePreview(true);
            if (input) this.resumeMessageInput(input);
            this.finishSeek(this._seekAudioState);
        },

        finishSeek(audio) {
            this._seekOrigin = null;
            this.paused = false;
            this._seekMoved = false;
            this.setSwitchValue(false);
            this._seekAudioState = null;
            this.restoreAudioState(audio);
            this._warning = "";
            this.refreshUi();
        },

        toggleSeek() {
            if (this.paused) this.closeSeek();
            else this.openSeek();
        },

        command101HasFollowingChoice(interpreter) {
            if (!interpreter || !interpreter._list) return false;
            const command = interpreter.currentCommand ? interpreter.currentCommand() : null;
            if (!command || command.code !== 101) return false;

            const list = interpreter._list;
            let i = Number(interpreter._index || 0) + 1;
            while (i < list.length && list[i] && list[i].code === 401) {
                i++;
            }
            return !!(list[i] && list[i].code === 102);
        },

        hasBlockingInput() {
            if (!$gameMessage) return false;

            // Same stop condition used by Triacontane EventSkip.js:
            // once any interactive message input exists, accelerated event
            // execution must stop immediately.
            const isChoice = !!($gameMessage.isChoice && $gameMessage.isChoice());
            const isNumber = !!($gameMessage.isNumberInput && $gameMessage.isNumberInput());
            const isItem = !!($gameMessage.isItemChoice && $gameMessage.isItemChoice());
            const blocked = isChoice || isNumber || isItem;
            if (blocked) {
                this.debugChoice("HAS_BLOCKING_INPUT", this.rootInterpreter(), {
                    isChoice, isNumber, isItem
                });
            }
            return blocked;
        },

        startUiSkipHold() {
            if (this._uiSkipHoldActive) return;
            if (!this.paused ||
                !$gameMap || !$gameMap.isEventRunning() ||
                this.hasBlockingInput()) {
                return;
            }

            this._uiSkipHoldActive = true;
            this._skipPermissionFromSeek = true;
            this._longPressBlockedUntilRelease = false;

            // Adopt the current rewind position, close the seek UI,
            // and continue directly into the existing skip backend.
            this.closeSeek();
            this.startLongPressSkip();
        },

        updateUiSkipHold() {
            if (!this._uiSkipHoldActive) return;

            if (!this._skipLatched) {
                this._uiSkipHoldActive = false;
            }
        },

        isLongPressSkipRunning() {
            return this._skipLatched || (LONG_PRESS_MODE === "eventSkip" && EVENT_SKIP_SWITCH_ID > 0 &&
                $gameSwitches && $gameSwitches.value(EVENT_SKIP_SWITCH_ID));
        },

        updateFastForwardState() {
            if (!FAST_FORWARD_INPUT_SYMBOL || this.paused || this.isLongPressSkipRunning()) {
                this.fastForwardActive = false;
                return;
            }
            if (!this.isActivationAllowed() || !$gameMap || !$gameMap.isEventRunning()) {
                this.fastForwardActive = false;
                return;
            }
            if (this.hasBlockingInput()) {
                this.fastForwardActive = false;
                return;
            }
            this.fastForwardActive = !!Input.isPressed(FAST_FORWARD_INPUT_SYMBOL);
        },

        isFastForwarding() {
            return !!this.fastForwardActive &&
                !this.paused &&
                !this.isLongPressSkipRunning() &&
                !!$gameMap &&
                $gameMap.isEventRunning() &&
                !this.hasBlockingInput();
        },

        finishInstantRouteMotion(character) {
            const jumping = character.isJumping && character.isJumping();
            if (!jumping && !(character.isMoving && character.isMoving())) return;

            // Instant skip bypasses the normal character update, including
            // the viewport scroll for the player or Keke's current target.
            const focus = $gameScreen?._cameraParamKe?.chara || $gamePlayer;
            const follows = character === focus;
            const lastX = follows ? character.scrolledX() : 0;
            const lastY = follows ? character.scrolledY() : 0;
            if (jumping) {
                character._jumpCount = 1;
                character.updateJump();
            } else {
                character._realX = character._x;
                character._realY = character._y;
                character.refreshBushDepth();
            }
            if (follows) Game_Player.prototype.updateScroll.call(character, lastX, lastY);
            this.markCharacterDirty(character);
        },

        advanceInstantRoute(character) {
            if (!this.instantSkipActive || !character) return;
            if (!this._instantRoutes) this._instantRoutes = new Set();
            if (!this._instantRouteAttemptFrame) this._instantRouteAttemptFrame = new WeakMap();
            if (!character._moveRouteForcing) { this._instantRoutes.delete(character); return; }
            this._instantRoutes.add(character);
            const frame = typeof Graphics !== "undefined" ? Graphics.frameCount : this._instantFrameSerial || 0;
            if (this._instantRouteAttemptFrame.get(character) === frame) return;
            let guard = 0;
            const max = 10000;
            while (this.instantSkipActive && character._moveRouteForcing && guard++ < max) {
                if (this._instantFrameDeadline &&
                    performance.now() >= this._instantFrameDeadline) break;
                const previousIndex = character._moveRouteIndex;
                if (character._waitCount > 0) character._waitCount = 0;

                this.finishInstantRouteMotion(character);

                if (character.updateRoutineMove) character.updateRoutineMove();
                if (!this.instantSkipActive) break;

                this.finishInstantRouteMotion(character);
                // A blocked non-skippable step cannot improve by retrying
                // thousands of times before the map gets another update.
                if (character._moveRouteIndex === previousIndex && !character.isMovementSucceeded()) {
                    this._instantRouteAttemptFrame.set(character, frame);
                    break;
                }
                if (character._moveRoute && character._moveRoute.repeat && character._moveRouteIndex === 0) {
                    this._instantRouteAttemptFrame.set(character, frame);
                    break;
                }
            }

            if (!character._moveRouteForcing) this._instantRoutes.delete(character);
        },

        advanceInstantRoutes() {
            if (!this.instantSkipActive || !this._instantRoutes) return;
            for (const character of this._instantRoutes) {
                if (this._instantFrameDeadline && performance.now() >= this._instantFrameDeadline) break;
                this.advanceInstantRoute(character);
            }
        },

        setSkipStatusSwitch(value) {
            if (SKIP_STATUS_SWITCH_ID > 0 && $gameSwitches &&
                $gameSwitches.value(SKIP_STATUS_SWITCH_ID) !== value) {
                $gameSwitches.setValue(SKIP_STATUS_SWITCH_ID, value);
            }
        },

        checkSkipStatusSwitch() {
            if (!this._skipLatched || !$gameSwitches) return;
            const statusOff = SKIP_STATUS_SWITCH_ID > 0 && !$gameSwitches.value(SKIP_STATUS_SWITCH_ID);
            const backendOff = LONG_PRESS_MODE === "eventSkip" && !$gameSwitches.value(EVENT_SKIP_SWITCH_ID);
            if (!statusOff && !backendOff) return;

            if (this.sharedKeyDown) {
                this.sharedKeyLongTriggered = true;
                this._longPressBlockedUntilRelease = true;
            }
            this.stopLongPressSkip();
        },

        pendingSkipPicture() {
            for (let interpreter = this.rootInterpreter(); interpreter; interpreter = interpreter._childInterpreter) {
                if (interpreter._waitMode === WAIT_MODE_SKIP_PICTURE) return interpreter._sceneSeekPictureWait;
            }
            return null;
        },

        startInstantSkip() {
            if (this.paused || this.instantSkipActive) return;
            if (this._longPressBlockedUntilRelease) return;
            if (this.hasBlockingInput()) {
                this._longPressBlockedUntilRelease = true;
                return;
            }
            if (!$gameMap || !$gameMap.isEventRunning()) return;
            this.finalizeOpenEntry();
            this.instantSkipActive = true;
            this._instantRoutes = new Set([$gamePlayer, ...$gameMap.events(), ...$gamePlayer.followers()._data]
                .filter(character => character && character._moveRouteForcing));
            this._instantRouteAttemptFrame = new WeakMap();
            this._instantFrameDeadline = performance.now() + INSTANT_SKIP_TIME_BUDGET;
            this._skipLatched = true;
            this.debugChoice("START_INSTANT_SKIP", this.rootInterpreter());
            this._warning = "instantSkip";
            this.refreshUi();
            this.setSkipStatusSwitch(true);
            if (SKIP_FEEDBACK_ENABLED && this._skipLatched) this.startSkipFeedback();
        },

        stopInstantSkip() {
            this._skipLatched = false;
            if (this._skipActivePicture) this.hideSkipActivePicture();
            this._uiSkipHoldActive = false;
            this._skipPermissionFromSeek = false;
            this._instantFrameDeadline = 0;
            if (this._instantRoutes) this._instantRoutes.clear();
            if (!this.instantSkipActive) {
                this.setSkipStatusSwitch(false);
                return;
            }
            this.debugChoice("STOP_INSTANT_SKIP_BEFORE", this.rootInterpreter());
            this.instantSkipActive = false;
            this.setSkipStatusSwitch(false);
            this.debugChoice("STOP_INSTANT_SKIP_AFTER", this.rootInterpreter());
            this._warning = "";
            this.refreshUi();
        },

        startLongPressSkip() {
            if (this._skipGuide) this.hideSkipGuide();
            if (this._skipHoldGauge) this.hideSkipHoldGauge();
            if (this._skipLatched) return;
            if (!this._skipPermissionFromSeek && !this.isActivationAllowed()) return;
            if (this._longPressBlockedUntilRelease) return;
            if (this.hasBlockingInput()) {
                this._longPressBlockedUntilRelease = true;
                return;
            }
            if (LONG_PRESS_MODE === "instant") {
                // Permission gates starting, not continuation through switch
                // changes made by the event being skipped.
                this._skipPermissionFromSeek = true;
                this.startInstantSkip();
                return;
            }
            if (EVENT_SKIP_SWITCH_ID > 0 && $gameSwitches) {
                this.applying = true;
                try {
                    $gameSwitches.setValue(EVENT_SKIP_SWITCH_ID, true);
                    this._skipLatched = $gameSwitches.value(EVENT_SKIP_SWITCH_ID);
                } finally {
                    this.applying = false;
                }
                if (this._skipLatched) this.setSkipStatusSwitch(true);
                if (SKIP_FEEDBACK_ENABLED && this._skipLatched) this.startSkipFeedback();
            }
        },

        stopLongPressSkip() {
            this._skipLatched = false;
            this._uiSkipHoldActive = false;
            this._skipPermissionFromSeek = false;
            if (LONG_PRESS_MODE === "instant") {
                this.stopInstantSkip();
                return;
            }
            if (this._skipActivePicture) this.hideSkipActivePicture();
            this.setSkipStatusSwitch(false);
            if (EVENT_SKIP_SWITCH_ID > 0 && $gameSwitches) {
                this.applying = true;
                try {
                    $gameSwitches.setValue(EVENT_SKIP_SWITCH_ID, false);
                } finally {
                    this.applying = false;
                }
            }
        },

        startSkipFeedback() {
            if (SKIP_ACTIVE_PICTURE) this.showSkipActivePicture(SceneManager._scene);
            if (!SKIP_START_SE.name) return;

            // Ordinary event sound effects remain suppressed during instant skip.
            this._playingSkipStartSe = true;
            try {
                AudioManager.playSe({ ...SKIP_START_SE });
            } finally {
                this._playingSkipStartSe = false;
            }
        },

        showSkipActivePicture(scene) {
            if (!(scene instanceof Scene_Map)) return;
            let sprite = scene._sceneSeekActivePicture;
            if (this._skipActivePicture && this._skipActivePicture !== sprite) this.hideSkipActivePicture();
            if (!sprite) {
                sprite = new Sprite(scene._sceneSeekActivePictureBitmap || ImageManager.loadPicture(SKIP_ACTIVE_PICTURE));
                sprite.x = SKIP_ACTIVE_PICTURE_X;
                sprite.y = SKIP_ACTIVE_PICTURE_Y;
                sprite.isPressed = () => false; // The overlay is never a ButtonPicture input target.
                scene._sceneSeekActivePicture = sprite;
            }
            const spriteset = scene._spriteset;
            const pictureId = SKIP_ACTIVE_PICTURE_ID;
            const target = pictureId > 0 && spriteset && (spriteset.getPictureFromId?.(pictureId) ||
                spriteset._pictureContainer?.children.find(child => child._pictureId === pictureId) ||
                spriteset._bustPictureContainer?.children.find(child => child._pictureId === pictureId));
            if (target?.parent) {
                // Follow the numbered picture's draw order without changing $gameScreen.
                if (sprite.parent) sprite.parent.removeChild(sprite);
                const parent = target.parent;
                sprite.zIndex = target.zIndex ?? 0;
                parent.addChildAt(sprite, parent.getChildIndex(target) + 1);
            } else if (sprite.parent !== scene) {
                sprite.zIndex = 0;
                scene.addChild(sprite);
            }
            sprite.visible = true;
            this._skipActivePicture = sprite;
        },

        hideSkipActivePicture() {
            const sprite = this._skipActivePicture;
            sprite.visible = false;
            if (sprite.parent) sprite.parent.removeChild(sprite);
            this._skipActivePicture = null;
        },

        isActivationAllowed() {
            if (ENABLE_SWITCH_ID <= 0 || !$gameSwitches) return true;
            const value = !!$gameSwitches.value(ENABLE_SWITCH_ID);
            return ENABLE_SWITCH_STATE === "off" ? !value : value;
        },

        updateSharedInput() {
            if (!INPUT_SYMBOL) return;

            const pressed = !!Input.isPressed(INPUT_SYMBOL);

            if (pressed && !this.sharedKeyDown) {
                this.sharedKeyDown = true;
                this.sharedKeyLongTriggered = false;
                this.sharedKeyDownAt = performance.now();
                if (this._skipLatched) {
                    this.stopLongPressSkip();
                    this.sharedKeyLongTriggered = true;
                    this._longPressBlockedUntilRelease = true;
                }
                return;
            }

            if (!pressed && this.sharedKeyDown) {
                const wasLong = this.sharedKeyLongTriggered;
                this.sharedKeyDown = false;
                this.sharedKeyLongTriggered = false;
                this.sharedKeyDownAt = 0;
                this._longPressBlockedUntilRelease = false;

                if (!wasLong && !this._skipLatched && (this.paused || this.isActivationAllowed())) {
                    // The activation condition only gates opening.
                    // Once seek is open, the same short press must always be able to close it.
                    this.requestToggle();
                }
            }
        },

        isRawTriggered(symbol) {
            if (this._rawInputIsTriggered) {
                return !!this._rawInputIsTriggered.call(Input, symbol);
            }
            return !!Input.isTriggered(symbol);
        },

        confirmSeekWithOk() {
            if (!this.paused) return false;
            if (!this.isRawTriggered("ok")) return false;

            // Reserve suppression before closing. Scene_Map continues updating in
            // this same frame, so the very same key press must not reach the
            // message window after paused becomes false.
            this._suppressOkFrames = Math.max(this._suppressOkFrames, 2);
            this.closeSeek();
            return true;
        },

        shouldBlockOkInput() {
            return this.paused || this._suppressOkFrames > 0;
        },

        restoreSeekUiRendering() {
            for (const [object, visible] of this._seekHiddenObjects || []) {
                object.visible = visible;
            }
            this._seekHiddenObjects = [];
            const scene = SceneManager._scene;
            if (scene && scene._sceneSeekHiddenIndicator) {
                scene._sceneSeekHiddenIndicator.visible = false;
            }
        },

        hideSeekUiRendering() {
            if (!this.paused || !this._seekUiHidden) return;
            const scene = SceneManager._scene;
            if (!scene) return;
            const objects = [scene._windowLayer, scene._sceneSeekUi];
            if (HIDE_PORTRAITS) {
                objects.push(scene._spSprite, scene._spSprite2, scene._spSprite3, scene._spSprite4);
            }
            const container = scene._spriteset && scene._spriteset._pictureContainer;
            if (container && HIDDEN_PICTURE_IDS.size) {
                objects.push(...container.children.filter(sprite => HIDDEN_PICTURE_IDS.has(sprite._pictureId)));
            }
            // WindowLayer.render checks visible, not renderable.
            this._seekHiddenObjects = objects.filter(Boolean).map(object => {
                const saved = [object, object.visible];
                object.visible = false;
                return saved;
            });
            const image = HIDDEN_INDICATORS[sceneSeekLanguageId()];
            if (!image) return;
            if (!scene._sceneSeekHiddenIndicator) {
                scene._sceneSeekHiddenIndicator = new Sprite();
                scene._sceneSeekHiddenIndicator.move(INDICATOR_X, INDICATOR_Y);
                scene.addChild(scene._sceneSeekHiddenIndicator);
            }
            const indicator = scene._sceneSeekHiddenIndicator;
            if (indicator._seekImage !== image) {
                indicator.bitmap = ImageManager.loadPicture(image);
                indicator._seekImage = image;
            }
            indicator.visible = true;
        },

        postSceneUpdate() {
            const pendingGauge = this._skipHoldGauge && !this._skipHoldGauge._holdCompleted;
            if ((this._skipGuide || pendingGauge) && !this.canShowSkipGuide()) {
                if (this._skipGuide) this.hideSkipGuide();
                if (pendingGauge) this.hideSkipHoldGauge();
            }
            this.hideSeekUiRendering();
            if (this._suppressOkFrames > 0) {
                this._suppressOkFrames--;
            }
        },

        preSceneUpdate() {
            if (this.paused && (this.isRawTriggered("cancel") || TouchInput.isCancelled() || this.ui?.isCancelTapped())) {
                // Consume the edge before the restored choice or map menu sees it.
                if (this.isRawTriggered("cancel")) Input._latestButton = null;
                if (TouchInput.isTriggered() || TouchInput.isCancelled()) {
                    if (!TouchInput.consumeUiPress?.()) TouchInput.clear();
                }
                this.cancelSeek();
                return;
            }
            // Give the player brief visual confirmation without delaying the skip.
            if (this._skipHoldGauge && this._skipHoldGauge._holdCompleted &&
                performance.now() >= this._skipHoldGauge._holdCompleteUntil) this.hideSkipHoldGauge();
            this.restoreSeekUiRendering();
            if (this._seekFontPending && FontManager._states["rmmz-mainfont"] === "loaded") {
                this._seekFontPending = false;
                this._previewMessageActive = false;
                if (this.paused) this.refreshMessagePreview();
            }
            this.updateUiSkipHold();
            this.updateSharedInput();
            this.checkSkipStatusSwitch();
            if (SKIP_ACTIVE_PICTURE && this._skipLatched && !this._skipActivePicture) {
                this.showSkipActivePicture(SceneManager._scene);
            }
            this._instantFrameDeadline = this.instantSkipActive
                ? performance.now() + INSTANT_SKIP_TIME_BUDGET : 0;
            if (this.paused && Input.isTriggered("shift")) {
                this._seekUiHidden = !this._seekUiHidden;
            }
            if (!this.paused) this._seekUiHidden = false;
            this.updateFastForwardState();

            // Fallback only: normally command102 is intercepted before it runs.
            // If another plugin creates choices by a different route, make sure
            // no long-press skip backend remains active while they are visible.
            if (this.pendingChoice && !this.sharedKeyPressed) {
            }
            if (this.pendingChoice && !this.instantSkipActive && !this.paused && !$gameMessage.isBusy()) {
            }
            if (this.hasBlockingInput()) {
                if (this.instantSkipActive || this.sharedKeyLongTriggered) {
                    this._longPressBlockedUntilRelease = true;
                }
                this.stopLongPressSkip();
            }

            // While the seek UI is open, OK means "confirm this seek position".
            // It must be consumed before Window_Message or other UI can treat it
            // as a normal message-advance input.
            if (this.confirmSeekWithOk()) {
                if (this._skipGuide) this.hideSkipGuide();
                if (this._skipHoldGauge) this.hideSkipHoldGauge();
                return;
            }

            // Explicit SeekSwitch OFF is always allowed to close seek.
            // Explicit ON still goes through openSeek(), which checks the activation condition.
            if (this.requestedSeekState !== null) {
                const state = !!this.requestedSeekState;
                this.requestedSeekState = null;
                if (state) {
                    this.openSeek();
                } else {
                    this.closeSeek();
                }
            }

            if (this.requestedToggle) {
                this.requestedToggle = false;
                if (this.paused) {
                    this.closeSeek();
                } else if (this.isActivationAllowed()) {
                    this.openSeek();
                }
            }

            // The activation condition is intentionally NOT checked while seek is open.
            // Rewinding may legitimately restore the permission switch to an older value.
            // That must not close the UI; the condition only controls starting a new seek.
            const holdingForSkip = this.sharedKeyDown &&
                !this.sharedKeyLongTriggered &&
                !this._longPressBlockedUntilRelease &&
                (this.paused || this.isActivationAllowed()) &&
                $gameMap && $gameMap.isEventRunning();
            const heldMs = holdingForSkip ? performance.now() - this.sharedKeyDownAt : 0;
            if (holdingForSkip && heldMs >= LONG_PRESS_MS) {
                const showFullGauge = SKIP_HOLD_GAUGE_ENABLED && this.canShowSkipGuide();
                if (this._skipGuide) this.hideSkipGuide();
                this.sharedKeyLongTriggered = true;

                // If the long press began while the seek UI was open,
                // adopt the currently selected seek position first.
                // closeSeek() commits any visible preview and discards the abandoned future.
                if (this.paused) {
                    this._skipPermissionFromSeek = true;
                    this.closeSeek();
                }

                // The same held key now continues directly into the existing
                // long-press skip backend (instant or EventSkip.js mode).
                this.startLongPressSkip();
                if (showFullGauge && this._skipLatched) this.updateSkipHoldGauge(LONG_PRESS_MS);
            } else if (SKIP_GUIDE_ENABLED || SKIP_HOLD_GAUGE_ENABLED) {
                if (holdingForSkip && heldMs >= SKIP_GUIDE_DELAY_MS && this.canShowSkipGuide()) {
                    if (SKIP_GUIDE_ENABLED && !this._skipGuide) this.showSkipGuide(SceneManager._scene);
                    if (SKIP_HOLD_GAUGE_ENABLED) this.updateSkipHoldGauge(heldMs);
                } else {
                    if (this._skipGuide) this.hideSkipGuide();
                    if (this._skipHoldGauge && !this._skipHoldGauge._holdCompleted) this.hideSkipHoldGauge();
                }
            }

            if (this.instantSkipActive) {
                // If permission is revoked during a long-press skip, stop that skip.
                // This does not affect an already-open seek session.
                if ((!this._skipPermissionFromSeek && !this.isActivationAllowed()) ||
                    !$gameMap ||
                    !$gameMap.isEventRunning() ||
                    this.hasBlockingInput()) {
                    this.stopInstantSkip();
                }
            }

            // SeekSwitchId changes are handled by the Game_Switches.setValue hook
            // through requestedSeekState. Do not poll the raw value here while paused.
        },

        canShowSkipGuide() {
            return !this._skipLatched && !this._seekUiHidden &&
                (this.paused || this.isActivationAllowed()) && $gameMap && $gameMap.isEventRunning() &&
                !SceneManager.isSceneChanging() && !$gamePlayer.isTransferring() && !this.hasBlockingInput();
        },

        updateSkipHoldGauge(elapsedMs) {
            const scene = SceneManager._scene;
            if (typeof window.Sprite_ExtraGauge !== "function" || !(scene instanceof Scene_Map)) return;
            let gauge = scene._sceneSeekHoldGauge;
            if (!gauge) {
                const style = window.Sprite_ExtraGauge.findExternalStyle?.(SKIP_HOLD_GAUGE_STYLE_ID);
                const detail = style?.Detail || {};
                const layout = style?.Layout || {};
                // Use ExtraGauge's drawing without a party member, a game variable,
                // or the smoothing that normally follows changing battler values.
                class SkipHoldGauge extends window.Sprite_ExtraGauge {
                    findBattler() { return null; }
                    isValid() { return true; }
                    currentValue() { return this._value || 0; }
                    currentMaxValue() { return LONG_PRESS_MS; }
                    updateBitmap() {} // Updated only by the shared hold timer.

                    updateHoldPosition() {
                        const x = this._layout.x == null ? NaN : Number(this.findLayoutValue(this._layout.x));
                        const y = this._layout.y == null ? NaN : Number(this.findLayoutValue(this._layout.y));
                        this.x = Math.round(Number.isFinite(x) ? x : Graphics.width / 2);
                        this.y = Math.round(Number.isFinite(y) ? y : Graphics.height / 2);
                    }
                }
                gauge = new SkipHoldGauge({}, {
                    GaugeColorPreset: "time",
                    BackColor: detail.BackColor ?? "rgba(20, 15, 22, 0.86)",
                    GaugeColorLeft: detail.GaugeColorLeft ?? "#e88aa8",
                    GaugeColorRight: detail.GaugeColorRight ?? "#ffe3ee",
                    GaugeColorFullLeft: detail.GaugeColorFullLeft ?? "#fff3f9",
                    GaugeColorFullRight: detail.GaugeColorFullRight ?? "#fff3f9"
                }, {
                    x: layout.x === "" ? undefined : layout.x,
                    y: layout.y === "" ? undefined : layout.y,
                    width: layout.width || 300, height: layout.height || 16,
                    originX: layout.originX || "center", originY: layout.originY || "center",
                    GaugeX: layout.GaugeX, GaugeEndX: layout.GaugeEndX, GaugeHeight: layout.GaugeHeight,
                    Vertical: layout.Vertical, Mirror: layout.Mirror, realTime: layout.realTime
                });
                if (gauge._layout.Mirror) gauge.scale.x = -1;
                gauge.visible = false;
                scene._sceneSeekHoldGauge = gauge;
                scene.addChild(gauge);
            }
            if (!gauge.visible || gauge._layout.realTime) gauge.updateHoldPosition();
            if (!gauge.visible) scene.setChildIndex(gauge, scene.children.length - 1);
            gauge.visible = true;
            gauge._holdCompleted = elapsedMs >= LONG_PRESS_MS;
            if (gauge._holdCompleted) gauge._holdCompleteUntil = performance.now() + 80;
            if (gauge._value !== elapsedMs || this._skipHoldGauge !== gauge) {
                gauge._value = elapsedMs;
                gauge.redraw();
            }
            this._skipHoldGauge = gauge;
        },

        hideSkipHoldGauge() {
            const gauge = this._skipHoldGauge;
            if (!gauge) return;
            gauge.visible = false;
            this._skipHoldGauge = null;
        },

        runSkipGuideCommonEvent(commonEvent, guide) {
            if (!commonEvent || !commonEvent.list || $gameScreen !== guide.screen) return;
            const interpreter = new Game_Interpreter();
            // Let the selected branch load its pictures when drawn, rather than
            // preloading every language in the common event on the first key hold.
            interpreter.loadImages = () => {};
            const screen = guide.screen;
            const previousPictures = screen._pictures;
            const previousApplying = this.applying;
            this.applying = true;
            screen._pictures = guide.pictures;
            try {
                interpreter.setup(commonEvent.list);
                interpreter.update();
            } finally {
                guide.pictures = screen._pictures;
                screen._pictures = previousPictures;
                this.applying = previousApplying;
            }
        },

        showSkipGuide(scene) {
            if (!(scene instanceof Scene_Map)) return;
            const commonEvent = SKIP_GUIDE_USES_IMAGE ? null : $dataCommonEvents[SKIP_GUIDE_SHOW_CE];
            if (!SKIP_GUIDE_USES_IMAGE && !commonEvent) return;
            const layer = new Sprite();
            const guide = { layer, screen: $gameScreen, pictures: [] };
            if (SKIP_GUIDE_USES_IMAGE) {
                layer.addChild(new Sprite(scene._sceneSeekGuideBitmap || ImageManager.loadPicture(SKIP_GUIDE_IMAGE)));
            } else {
                this.runSkipGuideCommonEvent(commonEvent, guide);
                for (const picture of guide.pictures) {
                    if (!picture || !picture.name()) continue;
                    const sprite = new Sprite(ImageManager.loadPicture(picture.name()));
                    const anchor = picture.origin() === 0 ? 0 : 0.5;
                    sprite.anchor.set(anchor, anchor);
                    sprite.x = picture.x();
                    sprite.y = picture.y();
                    sprite.scale.set(picture.scaleX() / 100, picture.scaleY() / 100);
                    sprite.opacity = picture.opacity();
                    sprite.blendMode = picture.blendMode();
                    layer.addChild(sprite);
                }
            }
            this._skipGuide = guide;
            scene.addChild(layer);
        },

        hideSkipGuide() {
            const guide = this._skipGuide;
            if (!guide) return;
            this._skipGuide = null;
            if (guide.layer.parent) guide.layer.parent.removeChild(guide.layer);
            guide.layer.destroy();
            if (SKIP_GUIDE_MODE === "commonEvent" && SKIP_GUIDE_HIDE_CE > 0) {
                this.runSkipGuideCommonEvent($dataCommonEvents[SKIP_GUIDE_HIDE_CE], guide);
            }
        },

        refreshUi() {
            if (!this.ui) return;
            this.ui.visible = this.paused;
            // Drawing a hidden bar also rebuilt its growing stop index after
            // every command, turning normal recording into quadratic work.
            if (this.paused && this.ui.refresh) this.ui.refresh();
        }
    };

    window.SceneSeekManager = SceneSeekManager;
    const _DM_createGameObjects_seek = DataManager.createGameObjects;
    DataManager.createGameObjects = function() {
        if (SceneSeekManager._skipGuide) SceneSeekManager.hideSkipGuide();
        if (SceneSeekManager._skipHoldGauge) SceneSeekManager.hideSkipHoldGauge();
        _DM_createGameObjects_seek.apply(this, arguments);
        SceneSeekManager.stopLongPressSkip();
        SceneSeekManager.paused = false;
        SceneSeekManager._seekOrigin = null;
        SceneSeekManager._seekAudioState = null;
        SceneSeekManager.reset();
        SceneSeekManager.sharedKeyDown = false;
        SceneSeekManager.sharedKeyLongTriggered = false;
        SceneSeekManager._longPressBlockedUntilRelease = false;
    };

    if (SKIP_STATUS_SWITCH_ID > 0 || (LONG_PRESS_MODE === "eventSkip" && EVENT_SKIP_SWITCH_ID > 0)) {
        const _DM_extractSaveContents_seek = DataManager.extractSaveContents;
        DataManager.extractSaveContents = function(contents) {
            _DM_extractSaveContents_seek.call(this, contents);
            SceneSeekManager.stopLongPressSkip();
            if (LONG_PRESS_MODE === "eventSkip" && $gameMap?.setEventSkip) $gameMap.setEventSkip(false);
        };
    }

    // ------------------------------------------------------------
    // Plugin commands
    // ------------------------------------------------------------
    PluginManager.registerCommand(pluginName, "OpenSeek", () => SceneSeekManager.openSeek());
    PluginManager.registerCommand(pluginName, "CloseSeek", () => SceneSeekManager.closeSeek());
    PluginManager.registerCommand(pluginName, "ToggleSeek", () => SceneSeekManager.toggleSeek());
    PluginManager.registerCommand(pluginName, "ClearHistory", () => SceneSeekManager.reset());
    PluginManager.registerCommand(pluginName, "StopSkipWhenPictureReady", function(args) {
        if (!SceneSeekManager._skipLatched) return;
        this._sceneSeekPictureWait = {
            variableId: numberParam(args.VariableId, 0, 0),
            variableValue: numberParam(args.VariableValue, 0),
            pictureId: numberParam(args.PictureId, 1, 1),
            pictureNamePrefix: String(args.PictureNamePrefix || ""),
            commonEventId: numberParam(args.ParallelCommonEventId, 0, 0),
            deadline: Graphics.frameCount + numberParam(args.TimeoutFrames, 120, 1)
        };
        this.setWaitMode(WAIT_MODE_SKIP_PICTURE);
    });

    // ------------------------------------------------------------
    // Shared input is polled through RPG Maker MZ Input.isPressed(symbol).
    // Direct DOM keyCode handling is intentionally not used, so key-config
    // plugins can remap the configured input symbol.
    // ------------------------------------------------------------

    // ------------------------------------------------------------
    // Main interpreter lifecycle
    // ------------------------------------------------------------
    const _GI_setup = Game_Interpreter.prototype.setup;
    Game_Interpreter.prototype.setup = function(list, eventId) {
        _GI_setup.call(this, list, eventId);
        SceneSeekManager.onMainSetup(this, list);
    };

    for (const [method, code] of [["setupChoices", 102], ["setupNumInput", 103], ["setupItemChoice", 104]]) {
        const setup = Game_Interpreter.prototype[method];
        Game_Interpreter.prototype[method] = function(params) {
            const result = setup.apply(this, arguments);
            const entry = SceneSeekManager.openEntry;
            if (!entry || this.currentCommand()?.code !== code) return result;
            const owner = [$gameMap, ...$gameMap.events(), ...$gameMap._commonEvents].find(owner => {
                let ip = owner._interpreter;
                while (ip && ip !== this) ip = ip._childInterpreter;
                return ip === this;
            });
            if (owner) {
                const input = { owner, depth: this._depth, list: this._list, index: this._index };
                if (code !== 102) {
                    input.initialValue = $gameVariables.value(params[0]);
                    SceneSeekManager._variableInput = entry.openedVariableInput = input;
                } else if (typeof $gameMessage._choiceCallback === "function") {
                    SceneSeekManager._choiceByCallback.set($gameMessage._choiceCallback, input);
                    entry.openedChoice = input;
                }
            }
            return result;
        };
    }

    const _GI_executeCommand = Game_Interpreter.prototype.executeCommand;
    Game_Interpreter.prototype.executeCommand = function() {
        if (SceneSeekManager.paused && !SceneSeekManager.applying) return false;
        // Game_Interpreter.update can execute many commands in a single call.
        // Yield before starting the next command rather than only outside it.
        if (SceneSeekManager.instantSkipActive && SceneSeekManager._instantFrameDeadline &&
            performance.now() >= SceneSeekManager._instantFrameDeadline) return false;
        const command = this.currentCommand ? this.currentCommand() : null;

        if (command && (command.code === 101 || command.code === 102)) {
            SceneSeekManager.debugChoice(
                command.code === 101 ? "BEFORE_COMMAND_101" : "BEFORE_COMMAND_102",
                this,
                {
                    hasFollowingChoice: command.code === 101
                        ? SceneSeekManager.command101HasFollowingChoice(this)
                        : null
                }
            );
        }

        if (SceneSeekManager.instantSkipActive && command) {
            if (command.code === 101 &&
                SceneSeekManager.command101HasFollowingChoice(this)) {
                SceneSeekManager.debugChoice("STOP_BEFORE_CHOICE_OWNING_101", this);
                SceneSeekManager.stopInstantSkip();
            } else if (command.code === 102) {
                SceneSeekManager.debugChoice("STOP_BEFORE_COMMAND_102", this);
                SceneSeekManager.stopInstantSkip();
            }
        }

        // Record command boundaries during instant event skip as well.
        // Instant skip accelerates execution, but it must still build the same
        // Undo/Redo history as normal playback so pictures, transparency,
        // movement routes, switches, variables, TRP_Skit state, camera/audio,
        // etc. can be rewound correctly after the skip finishes.
        // Choice-owning commands above stop instant skip before this point, so
        // normal choice/message lifecycle remains unchanged.
        if (!SceneSeekManager.applying && !SceneSeekManager.paused) {
            SceneSeekManager.onBeforeCommand(this);
            SceneSeekManager.noteCommandEffects(command);
        }

        let result;
        if (!SceneSeekManager._executingInterpreters) SceneSeekManager._executingInterpreters = [];
        SceneSeekManager._executingInterpreters.push(this);
        SceneSeekManager._executingCommandCount = (SceneSeekManager._executingCommandCount || 0) + 1;
        try {
            result = _GI_executeCommand.call(this);
        } finally {
            SceneSeekManager._executingCommandCount--;
            SceneSeekManager._executingInterpreters.pop();
        }
        if (SceneSeekManager._openSeekAfterCommand && !SceneSeekManager._executingCommandCount) {
            SceneSeekManager._openSeekAfterCommand = false;
            SceneSeekManager.openSeek();
        }

        if (command && (command.code === 101 || command.code === 102)) {
            SceneSeekManager.debugChoice(
                command.code === 101 ? "AFTER_COMMAND_101" : "AFTER_COMMAND_102",
                this,
                {
                    executeResult: result,
                    newIndex: Number(this._index || 0)
                }
            );
        }
        return result;
    };

    const _GI_terminate = Game_Interpreter.prototype.terminate;
    Game_Interpreter.prototype.terminate = function() {
        SceneSeekManager.onMainTerminate(this);
        _GI_terminate.call(this);
    };

    //-------------------------------------------------------------------------
    // Game_Screen
    //
    // Scene_Map itself continues updating while the seek UI is open.
    // Therefore Game_Screen.update() must be frozen as well; otherwise
    // Keke_FreeCamera's updateZoom() keeps advancing immediately after
    // a historical camera snapshot has been restored.
    const _GS_update_Seek = Game_Screen.prototype.update;
    Game_Screen.prototype.update = function() {
        if (SceneSeekManager.paused) return;
        return _GS_update_Seek.apply(this, arguments);
    };

    const _GI_update = Game_Interpreter.prototype.update;
    Game_Interpreter.prototype.update = function() {
        if (SceneSeekManager.paused && !SceneSeekManager.applying) return;
        if (SceneSeekManager._heldPreviewTexts && SceneSeekManager.isMainInterpreter(this)) {
            if (SceneSeekManager._heldPreviewTexts === $gameMessage._texts) return;
            SceneSeekManager._heldPreviewTexts = null;
        }
        _GI_update.call(this);
    };

    // Interpreter suspension alone does not stop forced routes/autonomous
    // movement. Keep map/player simulation frozen while sprites keep rendering.
    const updateTimer = Game_Timer.prototype.update;
    Game_Timer.prototype.update = function() {
        if (SceneSeekManager.paused) return;
        return updateTimer.apply(this, arguments);
    };
    const _Game_Map_update_seek = Game_Map.prototype.update;
    Game_Map.prototype.update = function() {
        if (SceneSeekManager.paused) return;
        // Give yielded routes the new frame's budget before interpreters and
        // parallel events can consume it, especially while messages wait for them.
        SceneSeekManager.advanceInstantRoutes();
        const result = _Game_Map_update_seek.apply(this, arguments);
        SceneSeekManager.advanceInstantRoutes();
        return result;
    };
    const _Game_Player_update_seek = Game_Player.prototype.update;
    Game_Player.prototype.update = function() {
        if (SceneSeekManager.paused) return;
        return _Game_Player_update_seek.apply(this, arguments);
    };

    // ------------------------------------------------------------
    // State hooks: switches / variables / self switches
    // ------------------------------------------------------------
    const _GS_setValue = Game_Switches.prototype.setValue;
    Game_Switches.prototype.setValue = function(switchId, value) {
        const oldValue = !!this.value(switchId);
        const newValue = !!value;
        const isSkipStatusSwitch = SKIP_STATUS_SWITCH_ID > 0 && Number(switchId) === SKIP_STATUS_SWITCH_ID;
        if (isSkipStatusSwitch && this === $gameSwitches && newValue && !SceneSeekManager._skipLatched) return;

        if (!SceneSeekManager.applying &&
            !SceneSeekManager._suppressSeekSwitchRequest &&
            SEEK_SWITCH_ID > 0 &&
            switchId === SEEK_SWITCH_ID &&
            oldValue !== newValue) {
            // Do not enter/leave seek in the middle of setValue itself.
            // Apply it at the start of the next Scene_Map update.
            SceneSeekManager.requestedSeekState = newValue;
        }

        if (!SceneSeekManager.applying && !SceneSeekManager.paused && SceneSeekManager.openEntry &&
            switchId !== SEEK_SWITCH_ID &&
            switchId !== EVENT_SKIP_SWITCH_ID &&
            !isSkipStatusSwitch &&
            switchId > 0 &&
            switchId < $dataSystem.switches.length &&
            oldValue !== newValue) {
            SceneSeekManager.addDelta({
                type: "switch",
                id: switchId,
                oldValue,
                newValue
            });
        }
        _GS_setValue.call(this, switchId, value);
        if (!newValue && (isSkipStatusSwitch || (LONG_PRESS_MODE === "eventSkip" &&
            EVENT_SKIP_SWITCH_ID > 0 && Number(switchId) === EVENT_SKIP_SWITCH_ID)) && this === $gameSwitches) {
            // Stop before the next event command, even within an accelerated update.
            SceneSeekManager.checkSkipStatusSwitch();
        }
    };

    const _GV_setValue = Game_Variables.prototype.setValue;
    Game_Variables.prototype.setValue = function(variableId, value) {
        if (!SceneSeekManager.applying && !SceneSeekManager.paused && SceneSeekManager.openEntry &&
            variableId > 0 &&
            variableId < $dataSystem.variables.length) {
            const oldValue = deepCopy(this.value(variableId));
            let newValue = value;
            if (typeof newValue === "number") newValue = Math.floor(newValue);
            if (!sameJson(oldValue, newValue)) {
                SceneSeekManager.addDelta({
                    type: "variable",
                    id: variableId,
                    oldValue,
                    newValue: deepCopy(newValue)
                });
            }
        }
        _GV_setValue.call(this, variableId, value);
    };

    const _GSS_setValue = Game_SelfSwitches.prototype.setValue;
    Game_SelfSwitches.prototype.setValue = function(key, value) {
        if (!SceneSeekManager.applying && !SceneSeekManager.paused && SceneSeekManager.openEntry) {
            const skey = key.join(",");
            const oldValue = !!this.value(key);
            const newValue = !!value;
            if (oldValue !== newValue) {
                SceneSeekManager.addDelta({
                    type: "selfSwitch",
                    key: skey,
                    oldValue,
                    newValue
                });
            }
        }
        _GSS_setValue.call(this, key, value);
    };

    // ------------------------------------------------------------
    // State hooks: pictures
    // ------------------------------------------------------------
    for (const name of ["showPicture","movePicture","rotatePicture","tintPicture","erasePicture"]) {
        if (!Game_Screen.prototype[name]) continue;
        const original = Game_Screen.prototype[name];
        Game_Screen.prototype[name] = function(pictureId, ...args) {
            SceneSeekManager.registerPicture(pictureId);
            return original.call(this, pictureId, ...args);
        };
    }

    // ------------------------------------------------------------
    // State hooks: screen effects
    // ------------------------------------------------------------
    for (const name of [
        "startFadeOut","startFadeIn","startTint","startFlash",
        "startShake","changeWeather"
    ]) {
        if (!Game_Screen.prototype[name]) continue;
        const original = Game_Screen.prototype[name];
        Game_Screen.prototype[name] = function(...args) {
            SceneSeekManager.registerScreen();
            return original.apply(this, args);
        };
    }

    // ------------------------------------------------------------
    // State hooks: map scroll
    // ------------------------------------------------------------
    if (Game_Map.prototype.startScroll) {
        const _GM_startScroll = Game_Map.prototype.startScroll;
        Game_Map.prototype.startScroll = function(...args) {
            SceneSeekManager.registerMapView();
            return _GM_startScroll.apply(this, args);
        };
    }

    // ------------------------------------------------------------
    // State hooks: characters
    // ------------------------------------------------------------
    const characterMethods = [
        "setPosition","locate","setDirection","moveStraight","moveDiagonally",
        "jump","setMoveSpeed","setMoveFrequency","setOpacity","setBlendMode",
        "setWalkAnime","setStepAnime","setDirectionFix","setThrough","setTransparent",
        // CharacterGraphicExtend / CharacterGraphicExtend_PriorityCommand
        "setImage","setScale","setOrigin","setAbsolute","setTone","setAngle",
        "shiftPosition","changeImage","setCgPriority","addCgPriority","resetCgPriority"
    ];
    const _GCB_update_sceneSeek = Game_CharacterBase.prototype.update;
    Game_CharacterBase.prototype.update = function() {
        SceneSeekManager.markCharacterDirty(this);
        const result = _GCB_update_sceneSeek.apply(this, arguments);
        // A forced route can establish a checkpoint from inside this update.
        // Its remaining movement/animation work belongs to the next checkpoint.
        SceneSeekManager.markCharacterDirty(this);
        return result;
    };
    for (const name of characterMethods) {
        if (!Game_CharacterBase.prototype[name]) continue;
        const original = Game_CharacterBase.prototype[name];
        Game_CharacterBase.prototype[name] = function(...args) {
            SceneSeekManager.registerCharacter(this);
            return original.apply(this, args);
        };
    }

    // MPP_MoveRouteEX can modify _x/_y directly from ROUTE_SCRIPT
    // (x=, y=, roundX/roundY). Record before every movement-route command so
    // those direct assignments are included even when no standard move method
    // is called.
    if (Game_Character.prototype.processMoveCommand) {
        const _GC_processMoveCommand_Seek = Game_Character.prototype.processMoveCommand;
        Game_Character.prototype.processMoveCommand = function(command) {
            if (this._moveRouteForcing) {
                const root = SceneSeekManager.rootInterpreter();
                const stack = SceneSeekManager._executingInterpreters || [];
                const executing = stack[stack.length - 1];
                const owner = executing && executing.currentCommand();
                // Instant skip drains command205 synchronously, before its
                // interpreter index advances. A checkpoint inside that route
                // must resume AFTER setup205 instead of starting it over.
                const inline205 = owner && owner.code === 205;
                if (root && (!executing || inline205)) {
                    const index = executing && executing._index;
                    const waitMode = executing && executing._waitMode;
                    try {
                        if (inline205) {
                            executing._index++;
                            if (owner.parameters[1].wait) executing._waitMode = "route";
                        }
                        SceneSeekManager.onBeforeCommand(root, {
                            code: 505, parameters: [],
                            route: { character: SceneSeekManager.characterKey(this), index: this._moveRouteIndex, code: command.code }
                        });
                    } finally {
                        if (inline205) {
                            executing._index = index;
                            executing._waitMode = waitMode;
                        }
                    }
                }
            }
            SceneSeekManager.registerCharacter(this);
            SceneSeekManager.noteCommandEffects(command, true);
            const result = _GC_processMoveCommand_Seek.apply(this, arguments);
            // Normal map updates also execute route commands outside the drain
            // loop. Do not leave a freshly created wait to count down at 60fps.
            if (SceneSeekManager.instantSkipActive && command.code === Game_Character.ROUTE_WAIT) this._waitCount = 0;
            return result;
        };
    }

    const _GC_updateRoutineMove_seek = Game_Character.prototype.updateRoutineMove;
    Game_Character.prototype.updateRoutineMove = function() {
        // Covers waits already in progress when skip starts, and the ordinary
        // map-update path when this frame's acceleration budget is exhausted.
        if (SceneSeekManager.instantSkipActive) this._waitCount = 0;
        return _GC_updateRoutineMove_seek.apply(this, arguments);
    };

    if (Game_Character.prototype.forceMoveRoute) {
        const _GC_forceMoveRoute = Game_Character.prototype.forceMoveRoute;
        Game_Character.prototype.forceMoveRoute = function(moveRoute) {
            SceneSeekManager.registerCharacter(this);
            const result = _GC_forceMoveRoute.call(this, moveRoute);
            if (SceneSeekManager._instantRouteAttemptFrame) SceneSeekManager._instantRouteAttemptFrame.delete(this);

            if (SceneSeekManager.instantSkipActive) SceneSeekManager.advanceInstantRoute(this);

            return result;
        };
    }

    // A new map starts a new seek history. Rewind across maps is not
    // supported yet, but seeking inside the destination map remains usable.
    const _GM_setup_sceneSeek = Game_Map.prototype.setup;
    Game_Map.prototype.setup = function(mapId) {
        _GM_setup_sceneSeek.call(this, mapId);
        SceneSeekManager.onMapSetup(mapId);
    };

    // Finalize the current-map entry before a transfer. Game_Map.setup()
    // will clear the old map history after the destination map is installed.
    if (Game_Player.prototype.reserveTransfer) {
        const _GP_reserveTransfer = Game_Player.prototype.reserveTransfer;
        Game_Player.prototype.reserveTransfer = function(...args) {
            if (SceneSeekManager.history.length > 0 || SceneSeekManager.openEntry) {
                SceneSeekManager.finalizeOpenEntry();
            }
            return _GP_reserveTransfer.apply(this, args);
        };
    }

    // ------------------------------------------------------------
    // Instant skip acceleration hooks
    // ------------------------------------------------------------
    const _GI_wait = Game_Interpreter.prototype.wait;
    Game_Interpreter.prototype.wait = function(duration) {
        if (SceneSeekManager.instantSkipActive) {
            this._waitCount = 0;
            return;
        }
        _GI_wait.call(this, duration);
    };

    const _GI_updateWaitCount_seek = Game_Interpreter.prototype.updateWaitCount;
    Game_Interpreter.prototype.updateWaitCount = function() {
        if (SceneSeekManager.instantSkipActive) this._waitCount = 0;
        return _GI_updateWaitCount_seek.apply(this, arguments);
    };

    const updateBalloon = Sprite_Balloon.prototype.update;
    Sprite_Balloon.prototype.update = function() {
        if (SceneSeekManager.paused && SceneManager._scene?._spriteset?._balloonSprites?.includes(this)) {
            this.updatePosition();
            return;
        }
        return updateBalloon.apply(this, arguments);
    };
    const processBalloons = Spriteset_Map.prototype.processBalloonRequests;
    Spriteset_Map.prototype.processBalloonRequests = function() {
        if (!SceneSeekManager.paused) return processBalloons.apply(this, arguments);
    };

    // Keep a partly typed line or a pending choice stationary until the seek is resolved.
    for (const type of [Window_Message, Window_NameBox, Window_ChoiceList, Window_NumberInput, Window_EventItem, Window_Gold]) {
        const update = type.prototype.update;
        type.prototype.update = function() {
            if (SceneSeekManager.paused) return;
            return update.apply(this, arguments);
        };
    }
    const _WM_updateWait_seek = Window_Message.prototype.updateWait;
    Window_Message.prototype.updateWait = function() {
        if (SceneSeekManager.instantSkipActive && !SceneSeekManager.hasBlockingInput()) this._waitCount = 0;
        return _WM_updateWait_seek.apply(this, arguments);
    };

    const _GI_updateWaitMode = Game_Interpreter.prototype.updateWaitMode;
    Game_Interpreter.prototype.updateWaitMode = function() {
        if (this._waitMode === WAIT_MODE_SKIP_PICTURE) {
            const request = this._sceneSeekPictureWait;
            const active = SceneSeekManager._skipLatched;
            if (active && request && Graphics.frameCount < request.deadline) {
                const variableReady = !request.variableId || $gameVariables.value(request.variableId) === request.variableValue;
                const picture = variableReady ? $gameScreen.picture(request.pictureId) : null;
                const name = picture && picture.name();
                if (!name || picture.opacity() !== 255 || !name.startsWith(request.pictureNamePrefix) ||
                    !ImageManager.loadPicture(name).isReady()) return true;
            }
            this._waitMode = "";
            this._sceneSeekPictureWait = null;
            if (active && request) SceneSeekManager.stopLongPressSkip();
            return false;
        }
        if (SceneSeekManager.instantSkipActive) {
            if (this._waitMode === "message") {
                SceneSeekManager.debugChoice("MESSAGE_WAIT_ENTER_NORMAL_LIFECYCLE", this);
                if (SceneSeekManager.hasBlockingInput()) {
                    SceneSeekManager.debugChoice("MESSAGE_WAIT_BLOCKING_INPUT", this);
                    SceneSeekManager.stopInstantSkip();
                }
                // Never clear $gameMessage here.
                // Window_Message must finish the message through its normal update
                // lifecycle so that startInput() can create/open ChoiceWindow.
                return _GI_updateWaitMode.call(this);
            }
            if (this._waitMode === "animation" || this._waitMode === "balloon") {
                this._waitMode = "";
                return false;
            }
        }
        return _GI_updateWaitMode.call(this);
    };

    const _GCE_update_seek = Game_CommonEvent.prototype.update;
    Game_CommonEvent.prototype.update = function() {
        const manager = SceneSeekManager;
        if (!manager.instantSkipActive || manager.pendingSkipPicture()?.commonEventId !== this._commonEventId) {
            return _GCE_update_seek.call(this);
        }
        // The renderer updates after the main event. Give just this parallel CE a
        // fresh budget if preceding work used the normal skip budget this frame.
        const previousDeadline = manager._instantFrameDeadline;
        manager._instantFrameDeadline = Math.max(previousDeadline || 0, performance.now() + INSTANT_SKIP_TIME_BUDGET);
        try {
            return _GCE_update_seek.call(this);
        } finally {
            if (manager.instantSkipActive) manager._instantFrameDeadline = previousDeadline;
        }
    };

    // Advance ordinary messages through RPG Maker's normal Window_Message
    // lifecycle instead of clearing $gameMessage from Game_Interpreter.
    if (typeof Window_Message !== "undefined" && Window_Message.prototype.isTriggered) {
        const _WM_isTriggered_sceneSeek = Window_Message.prototype.isTriggered;
        Window_Message.prototype.isTriggered = function() {
            if ((SceneSeekManager.instantSkipActive || SceneSeekManager.isFastForwarding()) &&
                !SceneSeekManager.hasBlockingInput()) {
                return true;
            }
            return _WM_isTriggered_sceneSeek.call(this);
        };
    }

    // Number/item input must never be auto-selected by instant skip.
    // EventSkip.js already has its own input-stop handling for these commands.
    for (const commandName of ["command103", "command104"]) {
        if (!Game_Interpreter.prototype[commandName]) continue;
        const original = Game_Interpreter.prototype[commandName];
        Game_Interpreter.prototype[commandName] = function(...args) {
            if (SceneSeekManager.instantSkipActive) {
                SceneSeekManager.stopInstantSkip();
            }
            return original.apply(this, args);
        };
    }

    // Character movement still executes, but one tile can settle in roughly one update.
    const _GCB_distancePerFrame = Game_CharacterBase.prototype.distancePerFrame;
    Game_CharacterBase.prototype.distancePerFrame = function() {
        if (SceneSeekManager.instantSkipActive) return 1;
        return _GCB_distancePerFrame.call(this);
    };

    // Keep scrubbing silent. During skip, keep BGM/BGS changes and the skip start SE.
    for (const method of ["playBgm", "playBgs"]) {
        const play = AudioManager[method];
        AudioManager[method] = function() {
            if (!SceneSeekManager.paused) return play.apply(this, arguments);
        };
    }
    const _AM_playSe_seek = AudioManager.playSe;
    AudioManager.playSe = function(se) {
        if (SceneSeekManager.paused || (SceneSeekManager.instantSkipActive && !SceneSeekManager._playingSkipStartSe)) return;
        _AM_playSe_seek.call(this, se);
    };

    if (AudioManager.playMe) {
        const _AM_playMe_seek = AudioManager.playMe;
        AudioManager.playMe = function(me) {
            if (SceneSeekManager.paused || SceneSeekManager.instantSkipActive) return;
            _AM_playMe_seek.call(this, me);
        };
    }

    // Do not queue visual-only animations that would play after the skip finishes.
    if (Game_Temp.prototype.requestAnimation) {
        const _GT_requestAnimation = Game_Temp.prototype.requestAnimation;
        Game_Temp.prototype.requestAnimation = function(targets, animationId, mirror) {
            if (SceneSeekManager.instantSkipActive) return;
            _GT_requestAnimation.call(this, targets, animationId, mirror);
        };
    }

    if (Game_Temp.prototype.requestBalloon) {
        const _GT_requestBalloon = Game_Temp.prototype.requestBalloon;
        Game_Temp.prototype.requestBalloon = function(target, balloonId) {
            if (SceneSeekManager.instantSkipActive) return;
            _GT_requestBalloon.call(this, target, balloonId);
        };
    }

    // Picture transitions become their final state immediately.
    const _GS_movePicture_seek = Game_Screen.prototype.movePicture;
    Game_Screen.prototype.movePicture = function(pictureId, origin, x, y, scaleX, scaleY, opacity, blendMode, duration, easingType) {
        if (SceneSeekManager.instantSkipActive) duration = 0;
        _GS_movePicture_seek.call(this, pictureId, origin, x, y, scaleX, scaleY, opacity, blendMode, duration, easingType);
        if (SceneSeekManager.instantSkipActive) {
            const picture = this.picture(pictureId);
            if (picture) {
                picture._x = x;
                picture._y = y;
                picture._scaleX = scaleX;
                picture._scaleY = scaleY;
                picture._opacity = opacity;
                picture._blendMode = blendMode;
                picture._targetX = x;
                picture._targetY = y;
                picture._targetScaleX = scaleX;
                picture._targetScaleY = scaleY;
                picture._targetOpacity = opacity;
                picture._duration = 0;
            }
        }
    };

    const _GS_tintPicture_seek = Game_Screen.prototype.tintPicture;
    Game_Screen.prototype.tintPicture = function(pictureId, tone, duration) {
        if (SceneSeekManager.instantSkipActive) duration = 0;
        _GS_tintPicture_seek.call(this, pictureId, tone, duration);
        if (SceneSeekManager.instantSkipActive) {
            const picture = this.picture(pictureId);
            if (picture) {
                picture._tone = tone ? tone.slice() : [0, 0, 0, 0];
                picture._toneTarget = picture._tone.slice();
                picture._toneDuration = 0;
            }
        }
    };

    // Screen transitions become their destination state immediately.
    const _GScr_startFadeOut_seek = Game_Screen.prototype.startFadeOut;
    Game_Screen.prototype.startFadeOut = function(duration) {
        _GScr_startFadeOut_seek.call(this, SceneSeekManager.instantSkipActive ? 0 : duration);
        if (SceneSeekManager.instantSkipActive) {
            this._brightness = 0;
            this._fadeOutDuration = 0;
        }
    };

    const _GScr_startFadeIn_seek = Game_Screen.prototype.startFadeIn;
    Game_Screen.prototype.startFadeIn = function(duration) {
        _GScr_startFadeIn_seek.call(this, SceneSeekManager.instantSkipActive ? 0 : duration);
        if (SceneSeekManager.instantSkipActive) {
            this._brightness = 255;
            this._fadeInDuration = 0;
        }
    };

    const _GScr_startTint_seek = Game_Screen.prototype.startTint;
    Game_Screen.prototype.startTint = function(tone, duration) {
        _GScr_startTint_seek.call(this, tone, SceneSeekManager.instantSkipActive ? 0 : duration);
        if (SceneSeekManager.instantSkipActive) {
            this._tone = tone.slice();
            this._toneTarget = tone.slice();
            this._toneDuration = 0;
        }
    };

    const _GScr_startFlash_seek = Game_Screen.prototype.startFlash;
    Game_Screen.prototype.startFlash = function(color, duration) {
        if (SceneSeekManager.instantSkipActive) {
            this._flashColor = [0, 0, 0, 0];
            this._flashDuration = 0;
            return;
        }
        _GScr_startFlash_seek.call(this, color, duration);
    };

    const _GScr_startShake_seek = Game_Screen.prototype.startShake;
    Game_Screen.prototype.startShake = function(power, speed, duration) {
        if (SceneSeekManager.instantSkipActive) {
            this._shakePower = 0;
            this._shakeDuration = 0;
            this._shake = 0;
            return;
        }
        _GScr_startShake_seek.call(this, power, speed, duration);
    };

    const _GScr_changeWeather_seek = Game_Screen.prototype.changeWeather;
    Game_Screen.prototype.changeWeather = function(type, power, duration) {
        _GScr_changeWeather_seek.call(this, type, power, SceneSeekManager.instantSkipActive ? 0 : duration);
        if (SceneSeekManager.instantSkipActive) {
            this._weatherType = type;
            this._weatherPower = power;
            this._weatherPowerTarget = power;
            this._weatherDuration = 0;
        }
    };

    // ------------------------------------------------------------
    // Choice window visibility safety + detailed debug tracing
    // ------------------------------------------------------------
    if (typeof Window_ChoiceList !== "undefined") {
        const proto = Window_ChoiceList.prototype;

        const traceChoiceMethod = (name) => {
            const original = proto[name];
            if (typeof original !== "function") return;
            proto[name] = function() {
                SceneSeekManager.debugChoice("CHOICE_WINDOW_" + name.toUpperCase() + "_BEFORE", null, {
                    method: name
                });
                const result = original.apply(this, arguments);
                SceneSeekManager.debugChoice("CHOICE_WINDOW_" + name.toUpperCase() + "_AFTER", null, {
                    method: name
                });
                return result;
            };
        };

        // start needs the v0.7.3 visibility safety before the original method.
        if (typeof proto.start === "function") {
            const _WCL_start_sceneSeek = proto.start;
            proto.start = function() {
                SceneSeekManager.debugChoice("CHOICE_WINDOW_START_BEFORE", null);
                if (this.show) this.show();
                this.visible = true;
                SceneSeekManager.debugChoice("CHOICE_WINDOW_START_AFTER_FORCE_SHOW", null);
                const result = _WCL_start_sceneSeek.apply(this, arguments);
                SceneSeekManager.debugChoice("CHOICE_WINDOW_START_AFTER", null);
                return result;
            };
        }

        ["show", "hide", "open", "close", "activate", "deactivate",
         "select", "processOk", "processCancel"].forEach(traceChoiceMethod);
    }

    // While a real choice exists, record ChoiceWindow state changes.
    // This is test-play logging only and is intentionally lightweight outside choices.
    let _sceneSeekLastChoiceWindowState = "";
    const _SceneMap_update_sceneSeekChoiceDebug = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _SceneMap_update_sceneSeekChoiceDebug.apply(this, arguments);

        if (!Utils || !Utils.isOptionValid || !Utils.isOptionValid("test")) return;
        if (!$gameMessage || !$gameMessage.isChoice || !$gameMessage.isChoice()) {
            _sceneSeekLastChoiceWindowState = "";
            return;
        }

        const win = SceneSeekManager.choiceWindow();
        let state = "NO_WINDOW";
        if (win) {
            let idx = -999;
            let max = -999;
            try { idx = win.index ? win.index() : win._index; } catch (_) {}
            try { max = win.maxItems ? win.maxItems() : -999; } catch (_) {}
            state = [
                !!win.visible,
                Number(win.openness ?? win._openness ?? -999),
                !!win.active,
                Number(idx),
                Number(max),
                Number(win.x ?? 0),
                Number(win.y ?? 0),
                Number(win.width ?? 0),
                Number(win.height ?? 0),
                !!win._opening,
                !!win._closing
            ].join("|");
        }

        if (state !== _sceneSeekLastChoiceWindowState) {
            _sceneSeekLastChoiceWindowState = state;
            SceneSeekManager.debugChoice("CHOICE_WINDOW_STATE_CHANGED", null, {
                compactState: state
            });
        }
    };

    // ------------------------------------------------------------
    // Consume the MZ "ok" symbol while seek is active (and briefly after
    // confirmation). This is intentionally symbol-based, so keyboard/gamepad
    // remapping through Input.keyMapper / gamepadMapper is respected.
    // ------------------------------------------------------------
    const _Input_isTriggered_sceneSeek = Input.isTriggered;
    const _Input_isRepeated_sceneSeek = Input.isRepeated;
    const _Input_isLongPressed_sceneSeek = Input.isLongPressed;

    SceneSeekManager._rawInputIsTriggered = _Input_isTriggered_sceneSeek;

    Input.isTriggered = function(keyName) {
        if (keyName === "ok" && SceneSeekManager.shouldBlockOkInput()) {
            return false;
        }
        return _Input_isTriggered_sceneSeek.call(this, keyName);
    };

    Input.isRepeated = function(keyName) {
        if (keyName === "ok" && SceneSeekManager.shouldBlockOkInput()) {
            return false;
        }
        return _Input_isRepeated_sceneSeek.call(this, keyName);
    };

    Input.isLongPressed = function(keyName) {
        if (keyName === "ok" && SceneSeekManager.shouldBlockOkInput()) {
            return false;
        }
        return _Input_isLongPressed_sceneSeek.call(this, keyName);
    };

    // ------------------------------------------------------------
    // Scene integration
    // ------------------------------------------------------------
    const _SM_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        SceneSeekManager.preSceneUpdate();
        _SM_update.call(this);
        SceneSeekManager.postSceneUpdate();
    };

    function sceneSeekFastForwardMessageWindow(scene) {
        if (!SceneSeekManager.isFastForwarding()) return;
        if (!scene || !scene._messageWindow) return;
        if (!$gameMessage || !$gameMessage.isBusy || !$gameMessage.isBusy()) return;
        if (SceneSeekManager.hasBlockingInput()) {
            SceneSeekManager.fastForwardActive = false;
            return;
        }

        const messageWindow = scene._messageWindow;
        // One normal Window_Message.update has already occurred through Scene_Message.update.
        // Add only the remaining updates to reach the requested multiplier.
        for (let i = 1; i < FAST_FORWARD_RATE; i++) {
            if (!SceneSeekManager.isFastForwarding()) break;
            if (!$gameMessage.isBusy()) break;
            if (SceneSeekManager.hasBlockingInput()) {
                SceneSeekManager.fastForwardActive = false;
                break;
            }
            messageWindow.update();
        }
    }

    function sceneSeekPumpMessageWindow(scene) {
        if (!SceneSeekManager.instantSkipActive || SceneSeekManager.paused) return;
        if (!scene || !scene._messageWindow) return;
        if (!$gameMessage || !$gameMessage.isBusy || !$gameMessage.isBusy()) return;
        if (SceneSeekManager.hasBlockingInput()) {
            SceneSeekManager.stopLongPressSkip();
            return;
        }

        const messageWindow = scene._messageWindow;
        const startedAt = performance.now();
        let loops = 0;

        // Important: call the real Window_Message.update().
        // Do not mutate/clear $gameMessage directly.
        while (
            SceneSeekManager.instantSkipActive &&
            $gameMessage.isBusy() &&
            !SceneSeekManager.hasBlockingInput() &&
            loops < 48 &&
            (!SceneSeekManager._instantFrameDeadline || performance.now() < SceneSeekManager._instantFrameDeadline) &&
            performance.now() - startedAt < Math.min(6, INSTANT_SKIP_TIME_BUDGET)
        ) {
            messageWindow.update();
            loops++;

            if (SceneSeekManager.hasBlockingInput()) {
                SceneSeekManager.stopLongPressSkip();
                break;
            }
        }
    }

    const _SM_updateMainMultiply_seek = Scene_Map.prototype.updateMainMultiply;
    Scene_Map.prototype.updateMainMultiply = function() {
        // First perform exactly one ordinary Scene_Map main update.
        // A command101 can create its following choices during this call.
        _SM_updateMainMultiply_seek.call(this);

        // Visible fast-forward: unlike instant skip, do not zero durations.
        // Re-run the ordinary map update so waits, movement, screen effects,
        // TRP_SkitMZ animations, etc. naturally advance at the requested rate.
        if (SceneSeekManager.isFastForwarding()) {
            for (let i = 1; i < FAST_FORWARD_RATE; i++) {
                if (!SceneSeekManager.isFastForwarding()) break;
                if (SceneManager.isSceneChanging()) break;
                if (!$gameMap || !$gameMap.isEventRunning()) break;
                if (SceneSeekManager.hasBlockingInput()) {
                    SceneSeekManager.fastForwardActive = false;
                    break;
                }
                _SM_updateMainMultiply_seek.call(this);
                if (SceneSeekManager.hasBlockingInput()) {
                    SceneSeekManager.fastForwardActive = false;
                    break;
                }
            }
            sceneSeekFastForwardMessageWindow(this);
        }

        if (!SceneSeekManager.instantSkipActive || SceneSeekManager.paused || SceneSeekManager.pendingSkipPicture()) return;

        // v0.8.1: accelerate the real message window lifecycle itself.
        // This preserves startInput()/ChoiceWindow behavior while avoiding
        // one-message-step-per-render-frame slowdown.
        sceneSeekPumpMessageWindow(this);

        if (!SceneSeekManager.instantSkipActive || SceneSeekManager.paused) return;

        // Critical: check BEFORE the first accelerated interpreter update.
        // If the ordinary update above just created a choice, do not execute
        // even one extra root.update() in the same frame.
        if (SceneSeekManager.hasBlockingInput()) {
            SceneSeekManager.stopLongPressSkip();
            return;
        }

        const root = SceneSeekManager.rootInterpreter();
        if (!root || !root.isRunning || !root.isRunning()) {
            SceneSeekManager.stopLongPressSkip();
            return;
        }

        const startedAt = performance.now();
        let loops = 0;
        while (
            SceneSeekManager.instantSkipActive &&
            root.isRunning() &&
            !SceneManager.isSceneChanging() &&
            loops < INSTANT_SKIP_MAX_LOOPS &&
            (!SceneSeekManager._instantFrameDeadline || performance.now() < SceneSeekManager._instantFrameDeadline) &&
            performance.now() - startedAt < INSTANT_SKIP_TIME_BUDGET
        ) {
            // EventSkip.js concept: interactive input is a hard boundary.
            // Check both before and after every accelerated interpreter update.
            if (SceneSeekManager.hasBlockingInput()) {
                SceneSeekManager.stopLongPressSkip();
                break;
            }

            // Message progression belongs to Window_Message. Repeatedly updating
            // only the interpreter cannot advance it and previously tempted us
            // to clear $gameMessage manually. Return to the normal scene update.
            if (root._waitMode === "message" && $gameMessage && $gameMessage.isBusy && $gameMessage.isBusy()) {
                break;
            }

            SceneSeekManager.advanceInstantRoutes();
            if (!SceneSeekManager.instantSkipActive) break;
            root.update();
            loops++;
            // This wait needs a map frame and asset I/O, not extra root updates.
            if (SceneSeekManager.pendingSkipPicture()) break;

            if (SceneSeekManager.hasBlockingInput()) {
                SceneSeekManager.stopLongPressSkip();
                break;
            }

            if ($gamePlayer && $gamePlayer.isTransferring && $gamePlayer.isTransferring()) {
                break;
            }
        }

        if (!root.isRunning()) {
            SceneSeekManager.stopLongPressSkip();
        }
    };

    const _SM_createDisplayObjects = Scene_Map.prototype.createDisplayObjects;
    Scene_Map.prototype.createDisplayObjects = function() {
        _SM_createDisplayObjects.call(this);
        if (SKIP_GUIDE_USES_IMAGE) this._sceneSeekGuideBitmap = ImageManager.loadPicture(SKIP_GUIDE_IMAGE);
        if (SKIP_ACTIVE_PICTURE) this._sceneSeekActivePictureBitmap = ImageManager.loadPicture(SKIP_ACTIVE_PICTURE);
        this._sceneSeekUi = new Sprite_SceneSeekUI();
        this.addChild(this._sceneSeekUi);
        SceneSeekManager.ui = this._sceneSeekUi;
    };

    const _SM_terminate = Scene_Map.prototype.terminate;
    Scene_Map.prototype.terminate = function() {
        if (SceneSeekManager._skipGuide) SceneSeekManager.hideSkipGuide();
        if (SceneSeekManager._skipHoldGauge) SceneSeekManager.hideSkipHoldGauge();
        if (SceneSeekManager._skipActivePicture) SceneSeekManager.hideSkipActivePicture();
        if (this._sceneSeekActivePicture) {
            this._sceneSeekActivePicture.destroy();
            this._sceneSeekActivePicture = null;
        }
        SceneSeekManager.restoreSeekUiRendering();
        SceneSeekManager._seekUiHidden = false;
        if (!SceneManager.isNextScene(Scene_Map)) SceneSeekManager.stopLongPressSkip();
        if (SceneSeekManager.ui === this._sceneSeekUi) SceneSeekManager.ui = null;
        _SM_terminate.call(this);
    };

    // ------------------------------------------------------------
    // Seek UI
    // ------------------------------------------------------------
    function Sprite_SceneSeekUI() {
        this.initialize(...arguments);
    }

    Sprite_SceneSeekUI.prototype = Object.create(Sprite.prototype);
    Sprite_SceneSeekUI.prototype.constructor = Sprite_SceneSeekUI;

    Sprite_SceneSeekUI.prototype.initialize = function() {
        Sprite.prototype.initialize.call(this);
        this.bitmap = new Bitmap(Graphics.boxWidth, 114);
        this.x = 0;
        this.y = UI_Y_PARAM >= 0 ? UI_Y_PARAM : Math.max(0, Graphics.boxHeight - 130);
        this.visible = false;
        this._lastPointer = -1;
        this._lastLength = -1;
        this._lastLanguageId = -1;
        this._dragging = false;
        this._leftHold = 0;
        this._rightHold = 0;
        this.refresh();
    };

    Sprite_SceneSeekUI.prototype.skipButtonRect = function() {
        const w = 190;
        const h = 28;
        return {
            x: Graphics.boxWidth - w - 14,
            y: 5,
            w: w,
            h: h
        };
    };

    Sprite_SceneSeekUI.prototype.cancelButtonRect = function() {
        const skip = this.skipButtonRect();
        return { x: skip.x - 120, y: skip.y, w: 112, h: skip.h };
    };

    Sprite_SceneSeekUI.prototype.isCancelTapped = function() {
        if (SceneSeekManager._seekUiHidden || !this.visible || !TouchInput.isTriggered()) return false;
        const r = this.cancelButtonRect();
        const x = TouchInput.x - this.x, y = TouchInput.y - this.y;
        return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
    };

    Sprite_SceneSeekUI.prototype.barRect = function() {
        const margin = 72;
        return {
            x: margin,
            y: 39,
            w: Math.max(80, Graphics.boxWidth - margin * 2),
            h: 18
        };
    };

    Sprite_SceneSeekUI.prototype.refresh = function() {
        this.visible = SceneSeekManager.paused;
        if (!this.visible || !this.bitmap) return;

        const b = this.bitmap;
        b.clear();

        b.fillRect(0, 0, Graphics.boxWidth, 114, "rgba(0,0,0,0.76)");

        const rect = this.barRect();
        b.fillRect(rect.x, rect.y + 6, rect.w, 6, "rgba(255,255,255,0.28)");

        const len = Math.max(1, SceneSeekManager.seekStops().length - 1);
        const ratio = Math.max(0, Math.min(1, SceneSeekManager.seekStopIndex() / len));
        const currentW = Math.round(rect.w * ratio);
        if (currentW > 0) {
            b.fillRect(rect.x, rect.y + 6, currentW, 6, "rgba(255,255,255,0.86)");
        }

        const knobX = rect.x + Math.round(rect.w * ratio);
        b.drawCircle(knobX, rect.y + 9, 9, "#ffffff");

        b.fontSize = 20;
        b.textColor = "#ffffff";
        b.outlineColor = "rgba(0,0,0,0.8)";
        b.outlineWidth = 4;
        const uiTexts = sceneSeekUiTexts();
        b.drawText(uiTexts.rewind, 12, 4, 220, 28, "left");

        const skipRect = this.skipButtonRect();
        b.fillRect(skipRect.x, skipRect.y, skipRect.w, skipRect.h, "rgba(255,255,255,0.15)");
        b.strokeRect(skipRect.x, skipRect.y, skipRect.w, skipRect.h, "rgba(255,255,255,0.75)");
        b.fontSize = 16;
        const cancel = this.cancelButtonRect();
        b.fillRect(cancel.x, cancel.y, cancel.w, cancel.h, "rgba(255,255,255,0.15)");
        b.strokeRect(cancel.x, cancel.y, cancel.w, cancel.h, "rgba(255,255,255,0.75)");
        b.drawText(uiTexts.cancelButton, cancel.x + 4, cancel.y, cancel.w - 8, cancel.h, "center");
        b.drawText(uiTexts.skipButton, skipRect.x + 4, skipRect.y, skipRect.w - 8, skipRect.h, "center");

        b.fontSize = 20;
        const center = `${SceneSeekManager.seekStopIndex()} / ${SceneSeekManager.seekStops().length - 1}`;
        b.drawText(center, 0, 4, Graphics.boxWidth, 28, "center");

        if (SHOW_DEBUG) {
            b.fontSize = 16;
            if (SceneSeekManager._warning === "instantSkip") {
                b.drawText(uiTexts.instantSkip, 12, 70, Graphics.boxWidth - 24, 24, "center");
            } else if (SceneSeekManager._warning) {
                b.drawText(SceneSeekManager._warning, 12, 70, Graphics.boxWidth - 24, 24, "center");
            } else {
                b.drawText(uiTexts.help, 12, 62, Graphics.boxWidth - 24, 22, "center");
                b.drawText(uiTexts.helpSkip, 12, 84, Graphics.boxWidth - 24, 22, "center");
            }
        }

        this._lastPointer = SceneSeekManager.pointer;
        this._lastLength = SceneSeekManager.history.length;
        this._lastLanguageId = sceneSeekLanguageId();
    };

    Sprite_SceneSeekUI.prototype.update = function() {
        Sprite.prototype.update.call(this);
        this.visible = SceneSeekManager.paused;
        if (!this.visible) {
            this._dragging = false;
            this._leftHold = 0;
            this._rightHold = 0;
            return;
        }

        if (this._lastPointer !== SceneSeekManager.pointer ||
            this._lastLength !== SceneSeekManager.history.length ||
            this._lastLanguageId !== sceneSeekLanguageId()) {
            this.refresh();
        }

        this.updateKeyboard();
        this.updateTouch();
    };

    Sprite_SceneSeekUI.prototype.seekAccelerationMultiplier = function(holdFrames) {
        // 60fps基準の段階加速。短押しの精度はそのまま維持し、
        // 押し続けた時だけ ×1 -> ×2 -> ×5 -> ×10 と加速する。
        if (holdFrames >= 180) return 10; // 約3秒
        if (holdFrames >= 90) return 5;   // 約1.5秒
        if (holdFrames >= 30) return 2;   // 約0.5秒
        return 1;
    };

    Sprite_SceneSeekUI.prototype.seekBaseStep = function() {
        const control = Input.isPressed("control");
        // Tabはゲーム側のキーコンフィグとは独立した物理修飾キーとして扱う。
        const tab = !!SceneSeekManager._physicalTabPressed;
        return tab ? TAB_STEP : (control ? CTRL_STEP : 1);
    };

    Sprite_SceneSeekUI.prototype.updateKeyboard = function() {
        const baseAmount = this.seekBaseStep();

        if (Input.isPressed("left")) {
            this._leftHold++;
            if (this._leftHold === 1 ||
                (this._leftHold > REPEAT_DELAY &&
                 (this._leftHold - REPEAT_DELAY) % REPEAT_INTERVAL === 0)) {
                const amount = baseAmount * this.seekAccelerationMultiplier(this._leftHold);
                SceneSeekManager.step(-amount);
            }
        } else {
            this._leftHold = 0;
        }

        if (Input.isPressed("right")) {
            this._rightHold++;
            if (this._rightHold === 1 ||
                (this._rightHold > REPEAT_DELAY &&
                 (this._rightHold - REPEAT_DELAY) % REPEAT_INTERVAL === 0)) {
                const amount = baseAmount * this.seekAccelerationMultiplier(this._rightHold);
                SceneSeekManager.step(amount);
            }
        } else {
            this._rightHold = 0;
        }

    };

    Sprite_SceneSeekUI.prototype.updateTouch = function() {
        if (SceneSeekManager._seekUiHidden) {
            this._dragging = false;
            return;
        }
        const rect = this.barRect();
        const skipRect = this.skipButtonRect();
        const localX = TouchInput.x - this.x;
        const localY = TouchInput.y - this.y;

        const inSkipButton =
            localX >= skipRect.x &&
            localX <= skipRect.x + skipRect.w &&
            localY >= skipRect.y &&
            localY <= skipRect.y + skipRect.h;

        if (TouchInput.isTriggered() && inSkipButton) {
            SceneSeekManager.startUiSkipHold();
            return;
        }
        const inBar =
            localX >= rect.x - 16 &&
            localX <= rect.x + rect.w + 16 &&
            localY >= rect.y - 18 &&
            localY <= rect.y + rect.h + 18;

        if (TouchInput.isTriggered() && inBar) {
            this._dragging = true;
            this.seekByX(localX, rect);
        } else if (this._dragging && TouchInput.isPressed()) {
            this.seekByX(localX, rect);
        }

        if (this._dragging && !TouchInput.isPressed()) {
            this._dragging = false;
        }
    };

    Sprite_SceneSeekUI.prototype.seekByX = function(localX, rect) {
        const ratio = Math.max(0, Math.min(1, (localX - rect.x) / rect.w));
        const stops = SceneSeekManager.seekStops();
        const target = Math.round((stops.length - 1) * ratio);
        SceneSeekManager.seekTo(stops[target]);
    };


    // -------------------------------------------------------------------------
    // TRP_SkitMZ compatibility
    // -------------------------------------------------------------------------
    if (typeof Skit !== "undefined" && Skit.prototype && Skit.prototype.update) {
        const _Skit_update_sceneSeek = Skit.prototype.update;
        Skit.prototype.update = function() {
            if (SceneSeekManager.paused) return;
            return _Skit_update_sceneSeek.apply(this, arguments);
        };
    }

})();
