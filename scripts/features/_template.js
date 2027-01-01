// ต้นแบบฟีเจอร์ใหม่: ก๊อปไฟล์นี้ เปลี่ยนชื่อ แล้วเพิ่มใน main.js
import { setStatus } from "../core/hud.js";

export default {
  id: "example", // ห้ามซ้ำกับฟีเจอร์อื่น

  // เรียกทุก TICK_STEP ต่อผู้เล่น 1 คน, dt = เวลาที่ผ่านไป (วินาที)
  update(player, dt) {
    setStatus(player, this.id, ""); // ใส่ข้อความเพื่อแสดงสถานะ, "" เพื่อซ่อน
  },

  // เรียกเมื่อผู้เล่นตาย
  reset(player) {
    setStatus(player, this.id, "");
  },
};
