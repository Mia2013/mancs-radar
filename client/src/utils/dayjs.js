import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/hu";

dayjs.extend(relativeTime);
dayjs.locale("hu");

export default dayjs;
