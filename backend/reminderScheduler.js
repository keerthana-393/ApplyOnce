const Application = require("./models/Application");

const checkReminders = async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const apps = await Application.find({ reminderDate: { $ne: null } });

  apps.forEach(async app => {
    const reminderStart = new Date(app.reminderDate);
    reminderStart.setHours(0, 0, 0, 0);

    const last = app.lastNotifiedAt
      ? new Date(app.lastNotifiedAt)
      : null;

    const diffDays =
      Math.floor((today - reminderStart) / (1000 * 60 * 60 * 24));

    if (diffDays >= 0 && diffDays % app.reminderInterval === 0) {
      if (!last || last.toDateString() !== today.toDateString()) {
        app.lastNotifiedAt = new Date();
        await app.save();

        console.log(`🔔 Reminder: ${app.companyName} - ${app.role}`);
      }
    }
  });
};

module.exports = checkReminders;
