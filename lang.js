// The Japanese texts of the page in English and Korean.  # stands for a number, @ for a name; text is put over as it appears on the page.
'use strict';
const TEXTS=`第二次世界大戦の戦場|Battlefields of World War II|제2차 세계대전의 전장
一時停止|Pause|일시 정지
歴史の一戦を、少ない部隊で指揮する|Lead a few units through a battle of history|적은 부대로 역사 속 전투를 지휘한다
一つの国を選び、1931年から1950年までの世界で戦う|Choose a country and fight in the world of 1931 to 1950|한 나라를 골라 1931년부터 1950년까지의 세계에서 싸운다
保存した進行を開く|Open a saved game|저장된 진행을 연다
動ける部隊 #|# units can still act|움직일 수 있는 부대 #
全部隊が行動済み|All units have acted|모든 부대가 행동함
戦況図|Map|전황도
次の部隊|Next|다음 부대
戻す|Undo|되돌리기
ターン終了|End turn|턴 종료
歩兵|Infantry|보병
歩兵（強襲）|Assault infantry|보병(강습)
自動車化歩兵|Motorised infantry|차량화 보병
騎兵|Cavalry|기병
特殊部隊|Special forces|특수부대
装甲車|Armoured cars|장갑차
軽戦車|Light tanks|경전차
中戦車|Medium tanks|중형전차
重戦車|Heavy tanks|중전차
超重戦車|Super-heavy tanks|초중전차
野砲|Field guns|야포
榴弾砲|Howitzers|곡사포
ロケット砲|Rocket artillery|로켓포
自走砲|Self-propelled guns|자주포
潜水艦|Submarine|잠수함
駆逐艦|Destroyer|구축함
巡洋艦|Cruiser|순양함
航空母艦|Aircraft carrier|항공모함
戦艦|Battleship|전함
トーチカ|Bunker|토치카
要塞砲|Fortress guns|요새포
沿岸砲|Coastal guns|해안포
平地|Open ground|평지
海|Sea|바다
砂漠|Desert|사막
丘陵|Hills|구릉
山地|Mountains|산지
高山|High mountains|고산
森林|Forest|삼림
市街|Town|시가지
この都市は今月の生産を終えています|This town has finished its production for the month|이 도시는 이번 달 생산을 마쳤습니다
資金か資材が足りません|Not enough money or materials|자금이나 자재가 부족합니다
この兵種は上限に達しています|This arm is at its limit|이 병종은 상한에 도달했습니다
置く場所がありません|There is no room for it|배치할 곳이 없습니다
戦闘爆撃機|Fighter-bombers|전투폭격기
爆撃機|Bombers|폭격기
戦略爆撃機|Strategic bombers|전략폭격기
空挺降下|Paratroop drop|공수 강하
短距離ミサイル|Short-range missile|단거리 미사일
中距離ミサイル|Medium-range missile|중거리 미사일
長距離ミサイル|Long-range missile|장거리 미사일
原子爆弾|Atomic bomb|원자폭탄
水素爆弾|Hydrogen bomb|수소폭탄
この基地は今月の出撃を終えています|This base has flown for the month|이 기지는 이번 달 출격을 마쳤습니다
特殊部隊が上限です|Special forces are at their limit|특수부대가 상한입니다
工場|Factory|공장
研究所|Laboratory|연구소
補給所|Depot|보급소
飛行場|Airfield|비행장
ミサイル基地|Missile base|미사일 기지
核兵器工場|Nuclear plant|핵무기 공장
防空砲|Anti-aircraft guns|방공포
鉄 +#|Steel +#|철 +#
特殊資源 +#|Special material +#|특수자원 +#
補充 #%|Recovery #%|보충 #%
増強すると　鉄 +#|Next: steel +#|증강 시 철 +#
増強すると　特殊資源 +#|Next: special material +#|증강 시 특수자원 +#
増強すると　補充 #%|Next: recovery #%|증강 시 보충 #%
増強すると　爆撃の損害 -#%|Next: bombing damage -#%|증강 시 폭격 피해 -#%
増強すると　@|Next: @|증강 시 @
出撃できない|No aircraft|출격 불가
戦闘爆撃機と空挺部隊|Fighter-bombers, paratroops|전투폭격기와 공수부대
爆撃機も|and bombers|폭격기도
戦略爆撃機も|and strategic bombers|전략폭격기도
中距離まで|Up to medium range|중거리까지
長距離も|and long range|장거리도
水素爆弾も|and hydrogen bombs|수소폭탄도
爆撃の損害 -#%|Bombing damage -#%|폭격 피해 -#%
なし|None|없음
あり|Yes|있음
これ以上は増強できません|It cannot be raised further|더 이상 증강할 수 없습니다
この都市は今月の工事を終えています|This town has finished its works for the month|이 도시는 이번 달 공사를 마쳤습니다
ここには築けません|No fort can be built here|여기에는 지을 수 없습니다
要塞の数が上限に達しています|The number of forts is at its limit|요새 수가 상한에 도달했습니다
近くの都市は工事を終えたばかりです|The town nearby has only just finished a fort|가까운 도시는 막 공사를 마쳤습니다
#ターン目|Round #|#턴째
@　#ターン目|@, round #|@　#턴째
#年#月　#ターン目|#/#　Round #|#년 #월　#턴째
保存する|Save|저장하기
保存 #|Slot #|저장 #
空き|Empty|비어 있음
ターンが終わるたびに、自動でも保存します。|The game is also saved by itself after every round.|턴이 끝날 때마다 자동으로도 저장합니다.
保存しました|Saved|저장했습니다
保存できませんでした|Could not be saved|저장하지 못했습니다
続きから|Continue|이어하기
自動の保存|Automatic save|자동 저장
保存した進行を開けませんでした|The saved game could not be opened|저장된 진행을 열지 못했습니다
塹壕と市街で粘り強く守る|Stubborn in trenches and towns|참호와 시가지에서 끈질기게 지킨다
突撃にすぐれ、市街戦に強い|Good in the assault and in street fighting|돌격과 시가전에 강하다
道路と平地で速く動ける|Fast on roads and open ground|도로와 평지에서 빠르다
荒れた土地でも速い|Fast even on rough ground|험한 땅에서도 빠르다
上陸、山岳、密林、要塞の攻撃にすぐれる|Excels in landings, mountains, jungle and against forts|상륙, 산악, 밀림, 요새 공격에 뛰어나다
偵察が速く、平地で強い|Fast scouts, strong on open ground|정찰이 빠르고 평지에서 강하다
速く、攻撃のあとも動ける|Fast, and can move after an attack|빠르고 공격 후에도 이동할 수 있다
突破の主力。攻撃のあとも動ける|The arm of breakthrough; can move after an attack|돌파의 주력. 공격 후에도 이동할 수 있다
厚い装甲で要点を破る|Breaks strongpoints with thick armour|두꺼운 장갑으로 요점을 깬다
最も厚い装甲を持つ|The thickest armour of all|가장 두꺼운 장갑
2マス先を撃ち、反撃を受けない|Fires two tiles away without return fire|2칸 앞을 쏘며 반격을 받지 않는다
2マス先を撃ち、要塞を崩す|Fires two tiles away and breaks forts|2칸 앞을 쏘며 요새를 무너뜨린다
2マス先へ激しい一斉射撃|Heavy salvoes two tiles away|2칸 앞으로 맹렬한 일제사격
装甲を持つ火砲|Guns behind armour|장갑을 갖춘 화포
見つかりにくく、艦船に強い|Hard to find, strong against ships|찾기 어렵고 함선에 강하다
2マス先を撃てる軽い艦|A light ship that fires two tiles away|2칸 앞을 쏘는 가벼운 함
2マス先を撃つ中心の艦|The backbone of the fleet, fires two tiles away|2칸 앞을 쏘는 중심 함
航空機で2マス先を強く打つ|Strikes hard two tiles away with aircraft|항공기로 2칸 앞을 강하게 친다
最も厚い装甲と大きな砲|The thickest armour and the biggest guns|가장 두꺼운 장갑과 거포
動けないが、守りが固い|Cannot move, but is hard to take|움직일 수 없지만 방어가 단단하다
2マス先を撃つ要塞|A fort that fires two tiles away|2칸 앞을 쏘는 요새
沿岸を守る大きな砲|Big guns that guard the coast|해안을 지키는 거포
部隊|Unit|부대
能力|Strength|능력
兵力|Men|병력
攻撃|Attack|공격
防御|Defence|방어
射程|Range|사거리
移動|Moves|이동
費用|Cost|비용
今の場所|Where it stands|현재 위치
地形|Ground|지형
鉄道|Railway|철도
塹壕|Trench|참호
守りの損害 -#%|Losses in defence -#%|방어 시 피해 -#%
補給|Supply|보급
#か月 途絶|Cut off for # months|#개월 끊김
届いている|In supply|유지됨
ここで受ける攻撃|Attacks received here|여기서 받는 공격
指揮官|Commander|지휘관
火砲|Guns|화포
機甲|Armour|기갑
艦隊|Fleet|함대
航空|Air|항공
行軍|March|행군
港|Port|항구
拠点|Post|거점
無所属|Nobody's|무소속
施設|Works|시설
陸軍|Army|육군
ミサイル|Missiles|미사일
ここでは生産できません。|Nothing can be made here.|여기서는 생산할 수 없습니다.
特殊|Special|특수
攻 #〜#　防 #|Atk #-#  Def #|공 #~#　방 #
攻 #〜#|Atk #-#|공 #~#
兵 #　射 #|Men #  Range #|병 #　사 #
射程 #|Range #|사거리 #
増強|Raise|증강
上限|Highest|상한
工事は一つの都市で、ひと月に一つです。|A town can do one work a month.|공사는 한 도시에서 한 달에 하나입니다.
@を編成しました。次のターンから動けます|@ formed. It can move next round|@ 편성 완료. 다음 턴부터 움직일 수 있습니다
@を増強しました|@ raised|@ 증강 완료
射程の中に目標がありません|There is no target within range|사거리 안에 목표가 없습니다
降下する場所を選んでください（赤い枠）|Choose where to drop (red tiles)|강하할 곳을 고르십시오(붉은 칸)
攻撃する敵を選んでください（赤い枠）|Choose the enemy to strike (red tiles)|공격할 적을 고르십시오(붉은 칸)
鉄道あり|Railway|철도 있음
攻撃の低下　歩 #%　機 #%　砲 #%|Attack loss: inf #%  armour #%  guns #%|공격 감소　보 #%　기 #%　포 #%
要塞|Forts|요새
@ 建設|Build @|@ 건설
移動を取り消しました|The move was taken back|이동을 취소했습니다
予想損害 #|Expected damage #|예상 피해 #
残り移動力 #|Moves left #|남은 이동력 #
兵力 # / #|Men # / #|병력 # / #
戦況|Now|전황
#年 作戦図|# plans|#년 작전도
枢軸側|Axis|추축
連合側|Allies|연합
中立|Neutral|중립
自国の部隊|Own units|자국 부대
補給切れ|Cut off|보급 단절
これまでの推定死傷者|Estimated casualties so far|지금까지의 추정 사상자
主な攻勢|Main thrusts|주공
支える攻勢|Supporting thrusts|조공
第三勢力|Third side|제3세력
自分の部隊（緑の輪）を押すと、動ける場所が白く出ます。攻撃できる敵には赤い照準が付きます。押すと実行します。|Press one of your units (green ring) and the tiles it can reach turn white. Enemies it can attack get a red sight. Press a tile or an enemy to act.|자기 부대(녹색 고리)를 누르면 갈 수 있는 곳이 하얗게 나옵니다. 공격할 수 있는 적에는 붉은 조준이 붙습니다. 누르면 실행합니다.
都市|Towns|도시
都市、工場、港を押すと生産の画面が開きます。「施設」で工場、研究所、補給所、飛行場、防空砲を増強できます。部隊がいる都市は、もう一度押すと開きます。|Press a town, factory or port to produce. Under Works you can raise factories, laboratories, depots, airfields and anti-aircraft guns. If a unit stands in the town, press it twice.|도시, 공장, 항구를 누르면 생산 화면이 열립니다. '시설'에서 공장, 연구소, 보급소, 비행장, 방공포를 증강할 수 있습니다. 부대가 있는 도시는 한 번 더 누르면 열립니다.
自分の領内の空いたマスを押すと、要塞を築けます。都市から5マス以内です。|Press an empty tile of your own land, at most 5 tiles from a town, to build a fort.|자기 영토의 빈 칸을 누르면 요새를 지을 수 있습니다. 도시에서 5칸 이내입니다.
自分の領内で、線路や都市の隣にいる部隊を選ぶと、右に「鉄道 敷設」が出ます。線路の上では「鉄道 撤去」が出ます。つながった線路の上は、ほとんど行動力を使わずに動けます。|Choose a unit on your own land beside a line or a town and "Lay rail" appears. On a line you can tear it up. Moving along connected lines costs almost nothing.|자기 영토에서 선로나 도시 옆에 있는 부대를 고르면 '철도 부설'이 나옵니다. 선로 위에서는 '철도 철거'가 나옵니다. 이어진 선로 위에서는 이동력을 거의 쓰지 않습니다.
地図|Map|지도
指で動かし、2本の指で拡大と縮小ができます。勝敗の条件は左下の「i」で見られます。|Drag to move, pinch with two fingers to zoom. Press "i" for the terms of victory.|손가락으로 움직이고 두 손가락으로 확대와 축소를 합니다. 승패 조건은 'i'에서 볼 수 있습니다.
シナリオ|Scenarios|시나리오
世界征服|World conquest|세계 정복
設定|Settings|설정
言語|Language|언어
画面|Layout|화면
自動|Automatic|자동
PC版|Computer|PC판
スマホ版|Phone|스마트폰판
音|Sound|소리
音楽|Music|음악
AIターンの演出|Show AI moves|AI 턴 연출
省略|Skip|생략
表示|Show|표시
地図の文字|Names on the map|지도 글자
標準|Normal|표준
大きい|Large|크게
保存した進行|Saved games|저장된 진행
すべて消去|Delete all|모두 삭제
遊び方|How to play|플레이 방법
本当に消去する|Really delete|정말 삭제
消去しました|Deleted|삭제했습니다
キーボードとマウス|Keyboard and mouse|키보드와 마우스
N：次の部隊　U：移動を取り消す　M：戦況図　I：部隊の詳しい情報　Enter：ターン終了　Esc：選択を外す　矢印：地図を動かす　＋と－：拡大と縮小　右クリック：選択を外す|N: next unit. U: undo move. M: map. I: unit details. Enter: end turn. Esc or right click: drop the choice. Arrows: move the map. + and -: zoom.|N: 다음 부대　U: 이동 취소　M: 전황도　I: 부대 상세　Enter: 턴 종료　Esc와 오른쪽 클릭: 선택 해제　화살표: 지도 이동　+와 -: 확대와 축소
右の年代を選び、地図で国を押してください|Choose a year on the right, then press a country|오른쪽에서 연대를 고르고 지도에서 나라를 누르십시오
年代を選び、地図で国を押してください|Choose a year, then press a country|연대를 고르고 지도에서 나라를 누르십시오
方面軍版|Commands|방면군판
国の一覧|Countries|국가 목록
国家|Country|국가
拠点 #　部隊 #|Posts #, units #|거점 #　부대 #
この国は選べません。|This country cannot be chosen.|이 나라는 고를 수 없습니다.
戻る|Back|돌아가기
枢軸　拠点 #|Axis, posts #|추축　거점 #
連合　拠点 #|Allies, posts #|연합　거점 #
中立　拠点 #|Neutral, posts #|중립　거점 #
第三勢力　拠点 #|Third side, posts #|제3세력　거점 #
欧州戦線|Europe|유럽 전선
アジア太平洋|Asia and Pacific|아시아·태평양
指揮する国|You command|지휘하는 나라
任務|Task|임무
防衛|Defend|방어
期間|Length|기간
#ターン|# rounds|#턴
目標|Objectives|목표
#か所|# places|#곳
戦闘|Fight|전투
# / #ターン　目標 # / #|Round # / #   Objectives # / #|# / #턴　목표 # / #
歩|Inf|보
機|Arm|기
砲|Gun|포
艦|Sea|함
特|Spc|특
鉄道 敷設|Lay rail|철도 부설
鉄道 撤去|Tear up rail|철도 철거
詳しい情報|Details|상세 정보
解散|Disband|해산
@を築きました。次のターンから戦えます|@ built. It can fight next round|@ 건설 완료. 다음 턴부터 싸울 수 있습니다
@を解散しますか。|Disband @?|@ 부대를 해산하시겠습니까?
残った兵力に応じて、費用の一部が戻ります。元には戻せません。|Part of the cost is returned, according to its strength. This cannot be undone.|남은 병력에 따라 비용의 일부가 돌아옵니다. 되돌릴 수 없습니다.
鉄道を敷きました|The line was laid|철도를 부설했습니다
鉄道を撤去しました|The line was torn up|철도를 철거했습니다
資材（⚙）が足りません|Not enough steel (⚙)|자재(⚙)가 부족합니다
空挺部隊が降下した。次のターンから動けます|The paratroops are down. They can move next round|공수부대가 강하했다. 다음 턴부터 움직일 수 있습니다
@に損害 #（敵の迎撃を受けた）|@ lost # (the enemy fought back)|@에 피해 #(적의 요격을 받음)
@に損害 #|@ lost #|@에 피해 #
@を撃破した|@ destroyed|@ 격파
与えた損害 #　受けた損害 #|Damage done #, taken #|준 피해 #　받은 피해 #
占領した|Captured|점령했다
次の目標を守り抜いてください。★は味方が確保しています。|Hold these places. A filled star is held by your side.|다음 목표를 지키십시오. ★는 아군이 확보한 곳입니다.
次の目標を攻め取ってください。★は味方が確保しています。|Take these places. A filled star is held by your side.|다음 목표를 점령하십시오. ★는 아군이 확보한 곳입니다.
完全勝利|Complete victory|완전 승리
戦略的勝利|Strategic victory|전략적 승리
戦術的勝利|Tactical victory|전술적 승리
第#ターンの終わりに#か所すべてを確保する|hold all # at the end of round #!|#턴 끝에 #곳을 모두 확보한다
第#ターンまでに#か所すべてを確保する|hold all # by round #!|#턴까지 #곳을 모두 확보한다
第#ターンの終わりに#か所以上を確保する|hold # or more at the end of round #!|#턴 끝에 #곳 이상을 확보한다
自軍の部隊がなくなると敗北です。|You lose when you have no units left.|아군 부대가 모두 없어지면 패배입니다.
敗北|Defeat|패배
確保した目標 # / #|Objectives held # / #|확보한 목표 # / #
すべての都市を失いました。|You have lost every town.|모든 도시를 잃었습니다.
勝利|Victory|승리
敵対する国はすべて降伏しました。|Every hostile country has surrendered.|적대하는 나라가 모두 항복했습니다.
AIターンを処理中 #秒　行動中：@|AI turn # s, active: @|AI 턴 처리 중 #초　행동 중: @
推定死傷者：なし|Estimated casualties: none|추정 사상자: 없음
AIターン完了（#秒）|AI turn complete (# s)|AI 턴 완료(#초)
動ける部隊はありません|No unit can move|움직일 수 있는 부대가 없습니다
敵対している国（拠点の数）|Hostile countries (posts)|적대 국가(거점 수)
宣戦布告|Declare war|선전포고
宣戦する|Declare war|선전포고
やめる|Cancel|취소
宣戦できる国はありません|There is no country to declare war on|선전포고할 수 있는 나라가 없습니다
宣戦すると、相手はすぐに敵になります。宣戦できるのは、あなただけです。|The country is an enemy at once. Only you can declare war.|선전포고하면 상대는 곧바로 적이 됩니다. 선전포고는 당신만 할 수 있습니다.
味方|Ally|우군
@に宣戦しますか。|Declare war on @?|@에 선전포고하시겠습니까?
この国は枢軸側に加わります。元には戻せません。|It joins the Axis. This cannot be undone.|이 나라는 추축 측에 가담합니다. 되돌릴 수 없습니다.
この国は連合側に加わります。元には戻せません。|It joins the Allies. This cannot be undone.|이 나라는 연합 측에 가담합니다. 되돌릴 수 없습니다.
この国は第三勢力に加わります。元には戻せません。|It joins the third side. This cannot be undone.|이 나라는 제3세력에 가담합니다. 되돌릴 수 없습니다.
あなたの国は今の陣営を離れ、枢軸側に加わります。元には戻せません。|Your country leaves its alliance and joins the Axis. This cannot be undone.|당신의 나라는 지금 진영을 떠나 추축 측에 가담합니다. 되돌릴 수 없습니다.
あなたの国は今の陣営を離れ、連合側に加わります。元には戻せません。|Your country leaves its alliance and joins the Allies. This cannot be undone.|당신의 나라는 지금 진영을 떠나 연합 측에 가담합니다. 되돌릴 수 없습니다.
あなたの国は今の陣営を離れ、第三勢力に加わります。元には戻せません。|Your country leaves its alliance and joins the third side. This cannot be undone.|당신의 나라는 지금 진영을 떠나 제3세력에 가담합니다. 되돌릴 수 없습니다.
この国は連合側に、あなたの国は枢軸側に加わります。元には戻せません。|It joins the Allies, and your country the Axis. This cannot be undone.|이 나라는 연합 측에, 당신의 나라는 추축 측에 가담합니다. 되돌릴 수 없습니다.
@に宣戦しました|War declared on @|@에 선전포고했습니다
設定と遊び方|Settings and help|설정과 플레이 방법
保存して題名に戻る|Save and leave|저장하고 제목으로`;
let UIW=null,RULES=[];
const quote=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
async function speak(l){opt.lang=l;ls('realwar_opt',JSON.stringify(opt));document.documentElement.lang=['ja','en','ko'][l];UIW=null;RULES=[];if(!l)return;const k=['','en','ko'][l];if(!RW.words[k])await loadScript(`data/${k}.js`).catch(()=>{RW.words[k]={};});
  UIW=new Map();for(const q of TEXTS.split('\n')){const a=q.split('|');if(a[0].includes('@'))RULES.push([new RegExp('^'+quote(a[0]).replace(/@/g,'(.+?)').replace(/#/g,'([\\d,.]+)')+'$'),a[0].replace(/[^@#]/g,''),a[l]]);else UIW.set(a[0],a[l]);}}
// one piece of text; what is not known stays as it is
function tr(s){if(!opt.lang||!s||!/[ぁ-んァ-ヶ一-龥]/.test(s))return s;const m=/^(\s*)([^]*?)(\s*)$/.exec(s),q=m[2];const r=one(q);return r===null?s:m[1]+r+m[3];}
function one(q){const W_=RW.words[['','en','ko'][opt.lang]]||{};if(UIW.has(q))return UIW.get(q);if(W_[q])return W_[q];
  const N_=[],k=q.replace(/\d[\d,.]*/g,v=>{N_.push(v);return'#';});if(UIW.has(k)){let t=UIW.get(k),n=N_;if(t.endsWith('!')){t=t.slice(0,-1);n=[N_[1],N_[0]];}let i=0;return t.replace(/#/g,()=>n[i++]);}
  for(const[re,sig,t]of RULES){const m=re.exec(q);if(!m)continue;const A=[],B=[];[...sig].forEach((c,i)=>(c==='@'?A:B).push(c==='@'?tr(m[i+1]):m[i+1]));let a=0,b=0;return t.replace(/[@#]/g,c=>c==='@'?A[a++]:B[b++]);}
  let m=/^([★☆]\s*)(.+)$/.exec(q);if(m)return m[1]+tr(m[2]);m=/^(推定死傷者|失った都市|行動中)：(.+)$/.exec(q);if(m)return{推定死傷者:['Estimated casualties: ','추정 사상자: '],失った都市:['Towns lost: ','잃은 도시: '],行動中:['Active: ','행동 중: ']}[m[1]][opt.lang-1]+tr(m[2]);
  m=/^(.+) ([\d,]+)人$/.exec(q);if(m)return tr(m[1])+' '+m[2]+(opt.lang===2?'명':'');m=/^(.+) (降伏|参戦|戦線を離脱)$/.exec(q);if(m)return tr(m[1])+{降伏:[' surrendered',' 항복'],参戦:[' enters the war',' 참전'],戦線を離脱:[' leaves the war',' 전선 이탈']}[m[2]][opt.lang-1];
  for(const c of['　',' / ','、','。']){if(!q.includes(c))continue;const P_=q.split(c),R_=P_.map(tr);if(R_.some((v,i)=>v!==P_[i]))return R_.join(c==='　'?'  ':c==='、'?', ':c);}return null;}
// everything the page shows passes here
function over_(n){if(n.nodeType===3){const t=tr(n.data);if(t!==n.data)n.data=t;}else if(n.nodeType===1&&n.tagName!=='CANVAS'&&n.id!=='tongue')for(const c of n.childNodes)over_(c);}
const EYE=new MutationObserver(L=>{if(!opt.lang)return;for(const m of L){if(m.type==='characterData')over_(m.target);else for(const n of m.addedNodes)over_(n);}});const listen=()=>EYE.observe(document.body,{childList:true,subtree:true,characterData:true});
const relabel=()=>{for(const[id,t]of[['#plan','戦況図'],['#next','次の部隊'],['#undo','戻す'],['#end','ターン終了']])$(id).textContent=t;};
