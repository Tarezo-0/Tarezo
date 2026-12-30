import bcrypt from "bcryptjs";

if (!process.stdin.isTTY || !process.stdout.isTTY) {
  console.error("شغّل هذا الأمر مباشرة من طرفية تفاعلية لإخفاء كلمة المرور أثناء الإدخال.");
  process.exit(1);
}

const password = await new Promise((resolve, reject) => {
  const input = process.stdin;
  let value = "";
  process.stdout.write("أدخل كلمة مرور المالك (لن تظهر الأحرف): ");
  input.setRawMode(true);
  input.resume();
  input.setEncoding("utf8");

  const cleanup = () => {
    input.setRawMode(false);
    input.pause();
    input.removeListener("data", onData);
  };
  const onData = (chunk) => {
    for (const char of chunk) {
      if (char === "\u0003") {
        cleanup();
        process.stdout.write("\nأُلغي التوليد.\n");
        reject(new Error("Cancelled"));
        return;
      }
      if (char === "\r" || char === "\n") {
        cleanup();
        process.stdout.write("\n");
        resolve(value);
        return;
      }
      if (char === "\u007f" || char === "\b") {
        value = value.slice(0, -1);
      } else {
        value += char;
      }
    }
  };
  input.on("data", onData);
});

if (password.length < 12) {
  console.error("استخدم كلمة مرور بطول 12 محرفاً على الأقل؛ لم يُطبع أي hash.");
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
console.log("OWNER_PASSWORD_HASH=" + hash);
