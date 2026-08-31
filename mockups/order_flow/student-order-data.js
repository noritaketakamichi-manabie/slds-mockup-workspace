/*
 * Mock history data for the student order screen. This is the complete local
 * sample dataset used by the comparison views; it is intentionally separate
 * from the presentational renderer. Text values are plain text by design.
 * The source HTML is a fictional sample, so a few historical fields are
 * completed here to make the five order records comparable.
 */
(function () {
  'use strict';
  window.StudentOrderHistoryData = [
    {
      id: 'ODG-540281', createdDate: '2026/03/04', submittedDate: '2026/03/05', status: '提出済', statusClass: 'status-submitted',
      detail: '個別コースのコース変更と、継続クラスの割引追加。英語教材は教材利用終了のためキャンセル。',
      products: [
        { key: 'individual-2025', name: '2025中1継続個別コース商品テスト', operation: '変更', operationClass: 'status-change', period: '2026/02/01〜03/31', changeDate: '2026/03/05', courses: ['社会 週2コマ / 社会Bクラス', '理科 週1コマ / 理科Cクラス'], discounts: ['2026/02/01〜03/31 兄弟割引・継続割引'], detail: '社会 週1→週2、社会A→社会B。英語コース（週1・英語A）を削除、理科（週1・理科C）を追加。', children: [{ name: '英語教材', operation: 'キャンセル', operationClass: 'status-cancel', period: '対象外', changeDate: '2026/03/05', detail: '教材利用終了のためキャンセル。' }] },
        { key: 'continued-class', name: '中1継続クラス受講', operation: '変更', operationClass: 'status-change', period: '2026/04/01〜未定', changeDate: '2026/03/05', courses: ['国語 週1コマ / 国語Aクラス', '数学 週2コマ / 数学Bクラス', '理科 週1コマ / 未登録'], discounts: ['2026/04/01〜04/30 初月：春季キャンペーン', '2026/05/01〜 兄弟割引・特待生割引'], detail: '4月分に春季キャンペーンを追加。', children: [] }
      ],
      billItems: [
        { name: '2025中1継続個別コース商品テスト', operation: '新規作成', month: '2026/03', discounts: ['兄弟割引・継続割引'], amount: 24000, discountAmount: 4000 },
        { name: '中1継続クラス受講', operation: '新規作成', month: '2026/04', discounts: ['春季キャンペーン'], amount: 18000, discountAmount: 2000 },
        { name: '中1継続クラス受講（変更前）', operation: 'キャンセル', month: '2026/04', discounts: [], amount: 20000, discountAmount: 0 },
        { name: '英語教材', operation: 'キャンセル', month: '2026/03', discounts: [], amount: 3000, discountAmount: 0 }
      ]
    },
    {
      id: 'ODG-540280', createdDate: '2026/02/28', submittedDate: '2026/03/01', status: '提出済', statusClass: 'status-submitted',
      detail: '継続クラス、教材、入会費、春期講習を登録。',
      products: [
        { key: 'continued-class', name: '中1継続クラス受講', operation: '新規', operationClass: 'status-active', period: '2026/04/01〜未定', changeDate: '', courses: ['国語 週1コマ / 国語Aクラス', '数学 週2コマ / 数学Bクラス', '理科 週1コマ / 未登録'], discounts: ['2026/04/01〜04/30 割引なし', '2026/05/01〜 兄弟割引・特待生割引'], detail: '継続クラスを登録。', children: [{ name: '国語教材', operation: '新規', operationClass: 'status-active', period: '対象外', changeDate: '', detail: '国語教材を登録。' }, { name: '数学教材', operation: '新規', operationClass: 'status-active', period: '対象外', changeDate: '', detail: '数学教材を登録。' }] },
        { key: 'admission', name: '入会費', operation: '新規', operationClass: 'status-active', period: '対象外（適用日 2026/03/01）', changeDate: '', courses: ['入会手続き'], discounts: [], detail: '入会費を登録。', children: [] },
        { key: 'spring', name: '単発春期講習', operation: '新規', operationClass: 'status-active', period: '2026/03/20', changeDate: '', courses: ['春期特別講座'], discounts: ['なし'], detail: '春期講習を登録。', children: [] }
      ],
      billItems: [
        { name: '中1継続クラス受講', operation: '新規作成', month: '2026/04', discounts: [], amount: 20000, discountAmount: 0 },
        { name: '国語教材', operation: '新規作成', month: '2026/04', discounts: [], amount: 1500, discountAmount: 0 },
        { name: '数学教材', operation: '新規作成', month: '2026/04', discounts: [], amount: 1500, discountAmount: 0 },
        { name: '入会費', operation: '新規作成', month: '2026/04', discounts: [], amount: 25000, discountAmount: 0 },
        { name: '単発春期講習', operation: '新規作成', month: '2026/03', discounts: [], amount: 8000, discountAmount: 0 }
      ]
    },
    {
      id: 'ODG-540279', createdDate: '2026/02/19', submittedDate: '2026/02/20', status: '取消済', statusClass: 'status-cancel', detail: '取消理由：本人都合。',
      products: [{ key: 'english-single', name: '単発英語講座', operation: 'キャンセル', operationClass: 'status-cancel', period: '2026/02/25', changeDate: '2026/02/20', courses: ['英語特別講座'], discounts: ['なし'], detail: '本人都合により取消。', children: [] }],
      billItems: [{ name: '単発英語講座', operation: 'キャンセル', month: '2026/02', discounts: [], amount: 5000, discountAmount: 0 }]
    },
    {
      id: 'ODG-540270', createdDate: '2026/01/19', submittedDate: '2026/01/20', status: '提出済', statusClass: 'status-submitted', detail: '個別商品と教材、単発講座を登録。',
      products: [
        { key: 'individual-2025', name: '2025中1継続個別コース商品テスト', operation: '新規', operationClass: 'status-active', period: '2026/02/01〜03/31', changeDate: '', courses: ['社会 週1コマ / 社会Aクラス', '英語 週1コマ / 英語Aクラス'], discounts: ['2026/02/01〜03/31 兄弟割引・継続割引'], detail: '個別コースを登録。', children: [{ name: '英語教材', operation: '新規', operationClass: 'status-active', period: '対象外', changeDate: '', detail: '英語教材を登録。' }] },
        { key: 'english-single', name: '単発英語講座', operation: '新規', operationClass: 'status-active', period: '2026/02/25', changeDate: '', courses: ['英語特別講座'], discounts: ['なし'], detail: '単発講座を登録。', children: [] }
      ], billItems: []
    },
    {
      id: 'ODG-540260', createdDate: '2025/11/30', submittedDate: '2025/12/01', status: '提出済', statusClass: 'status-submitted', detail: '冬期講習を登録。',
      products: [{ key: 'winter', name: '冬期講習', operation: '新規', operationClass: 'status-active', period: '2025/12/20〜12/31', changeDate: '', courses: ['冬期特別講座'], discounts: ['なし'], detail: '冬期講習を登録。', children: [] }],
      billItems: [{ name: '冬期講習', operation: '新規作成', month: '2025/12', discounts: [], amount: 10000, discountAmount: 0 }]
    }
  ];
}());
