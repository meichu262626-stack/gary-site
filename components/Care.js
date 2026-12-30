// 每篇文章最下面的固定提醒，最多三行。改一個字就是改全部文章，要先給總指揮部看
import Markdown from "./Markdown";

const EGG = /雞蛋|茶葉蛋|水煮蛋|荷包蛋|滷蛋|溏心蛋|溫泉蛋|半熟蛋|顆蛋/;
const RAW = /溏心|溫泉蛋|半熟/;
const CAF = /咖啡|冰美式|熱美式|綠茶|紅茶|烏龍|無糖茶/;

const WEEK = "one-week-fat-loss-menu";

export default function Care({ a }) {
  const t = a.body;
  const lines = [
    "會過敏的人，先看包裝成分，現做的先問店員。懷孕、哺乳、膽固醇高、有慢性病、正在吃藥、未滿 18 歲、常常吃到停不下來的人，先問醫師或營養師再照著吃。",
    a.slug !== WEEK && `一天三餐怎麼湊，看[一週減肥菜單](/articles/${WEEK}/)。`,
    [
      EGG.test(t) && "健康的人，一天 1～2 顆蛋。",
      RAW.test(t) && "溏心蛋、溫泉蛋、半熟蛋沒有全熟，懷孕的人、小小孩和長輩不要吃。",
      CAF.test(t) && "咖啡因大人一天 [300 毫克](https://www.fda.gov.tw/TC/siteListContent.aspx?id=51249&sid=13694)以內，12～18 歲 100 毫克以內，小孩不要喝，懷孕的人 [200 毫克](https://www.hpa.gov.tw/Pages/Detail.aspx?nodeid=4306&pid=13853)以內，茶也要算。",
    ].filter(Boolean).join(""),
  ].filter(Boolean);
  return (
    <div className="art-care">
      <Markdown text={lines.map((l) => `- ${l}`).join("\n")} />
    </div>
  );
}
