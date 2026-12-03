/**
 * OPTIONAL: emails you whenever a new order row is added to the Orders sheet.
 * Not tested against your sheet yet; try it with one test order first.
 *
 * Setup: open the Orders spreadsheet > Extensions > Apps Script > paste this > save.
 * Then Triggers (clock icon) > Add trigger > function: onNewOrder, event source: From spreadsheet, event type: On change.
 */
const NOTIFY_EMAIL = "you@example.com"; // change this

function onNewOrder(e) {
  if (e && e.changeType && e.changeType !== "INSERT_ROW" && e.changeType !== "OTHER") return;
  const sheet = SpreadsheetApp.getActive().getSheetByName("Orders");
  if (!sheet) return;
  const row = sheet.getRange(sheet.getLastRow(), 1, 1, 14).getValues()[0];
  const [id, created, status, name, phone, , , city, , pincode, items, total] = row;
  if (!id || status !== "New") return;
  MailApp.sendEmail(
    NOTIFY_EMAIL,
    "New order " + id + " (Rs " + total + ")",
    items + "\n\nCustomer: " + name + ", " + phone + "\nDeliver to: " + city + " " + pincode + "\nPlaced: " + created +
    "\n\nThey should message you on WhatsApp. If no chat arrives within a few minutes, message them."
  );
}
