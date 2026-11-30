// Gift card calculator: validates the form, then calculates VAT and totals.
(function () {
  "use strict";

  // ----- Constants -----
  var VAT_RATE = 0.10;          // 10% VAT; card values are VAT-inclusive
  var POST_FEE = 3.00;          // flat fee for physical cards (GBP)
  var GIFT_BOX_FEE = 2.50;      // optional premium gift box (GBP)
  var MIN_VALUE = 5, MAX_VALUE = 200, MIN_QTY = 1, MAX_QTY = 20;

  // ----- DOM references -----
  var form = document.getElementById("giftcard-form");
  var valueInput = document.getElementById("value");
  var qtyInput = document.getElementById("quantity");
  var giftbox = document.getElementById("giftbox");
  var formError = document.getElementById("form-error");
  var result = document.getElementById("result");

  // Format a number as pounds with exactly two decimal places
  function money(n) { return "\u00A3" + n.toFixed(2); }

  // Round to pence to avoid floating point drift (e.g. 9.090909...)
  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  // Show or clear an error for one field
  function setError(id, message) {
    var msg = document.getElementById(id + "-error");
    var field = document.getElementById(id);
    msg.textContent = message;
    if (field) { field.classList.toggle("invalid", message !== ""); field.setAttribute("aria-invalid", message !== "" ? "true" : "false"); }
  }

  // Validate every input. Returns an object of clean values, or null if anything is invalid.
  function validate() {
    var errors = 0;
    var rawValue = valueInput.value.trim();
    var rawQty = qtyInput.value.trim();
    var delivery = form.elements.delivery.value;   // "" if nothing chosen

    // Gift card value: must be a finite number from 5 to 200
    var value = Number(rawValue);
    if (rawValue === "" || !isFinite(value)) {
      setError("value", "Enter the card value as a number, for example 50."); errors++;
    } else if (value < MIN_VALUE || value > MAX_VALUE) {
      setError("value", "The value must be between \u00A3" + MIN_VALUE + " and \u00A3" + MAX_VALUE + "."); errors++;
    } else if (Math.round(value * 100) !== value * 100 && Math.abs(Math.round(value * 100) - value * 100) > 1e-6) {
      setError("value", "Use no more than two decimal places."); errors++;
    } else { setError("value", ""); }

    // Quantity: whole number from 1 to 20
    var qty = Number(rawQty);
    if (rawQty === "" || !isFinite(qty)) {
      setError("quantity", "Enter how many cards you want as a whole number."); errors++;
    } else if (!Number.isInteger(qty)) {
      setError("quantity", "Quantity must be a whole number, with no decimals."); errors++;
    } else if (qty < MIN_QTY || qty > MAX_QTY) {
      setError("quantity", "You can buy between " + MIN_QTY + " and " + MAX_QTY + " cards at a time."); errors++;
    } else { setError("quantity", ""); }

    // Delivery: one radio must be selected
    if (delivery !== "egift" && delivery !== "physical") {
      setError("delivery", "Choose e-gift or physical delivery."); errors++;
    } else { setError("delivery", ""); }

    // Gift box only makes sense for physical cards
    if (giftbox.checked && delivery === "egift") {
      setError("giftbox", "A gift box can only be added to physical cards."); errors++;
    } else { setError("giftbox", ""); }

    if (errors > 0) {
      formError.textContent = "Please fix the " + errors + (errors === 1 ? " problem" : " problems") + " marked below. Your last result has not been changed.";
      formError.hidden = false;
      return null;
    }
    formError.hidden = true;
    return { value: value, qty: qty, delivery: delivery, giftbox: giftbox.checked };
  }

  // Calculate using the formulas from the brief
  function calculate(v) {
    var gross = round2(v.value * v.qty);                       // Gross subtotal
    var vat = round2(gross * (VAT_RATE / (1 + VAT_RATE)));     // VAT portion
    var net = round2(gross - vat);                             // Subtotal ex-VAT
    var post = v.delivery === "physical" ? POST_FEE : 0;
    var box = (v.delivery === "physical" && v.giftbox) ? GIFT_BOX_FEE : 0;
    var total = round2(gross + post + box);
    return { net: net, vat: vat, post: post, box: box, total: total };
  }

  // Write the numbers into the page (textContent only, never innerHTML)
  function show(v, c) {
    document.getElementById("result-summary").textContent =
      v.qty + " \u00D7 " + money(v.value) + " " + (v.delivery === "physical" ? "physical" : "e-gift") + (v.qty === 1 ? " card" : " cards");
    document.getElementById("out-net").textContent = money(c.net);
    document.getElementById("out-vat").textContent = money(c.vat);
    document.getElementById("out-post").textContent = money(c.post);
    document.getElementById("row-box").hidden = c.box === 0;
    document.getElementById("out-box").textContent = money(c.box);
    document.getElementById("out-total").textContent = money(c.total);
    result.hidden = false;   // the result area only appears after a valid submit
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var values = validate();
    if (values === null) { return; }   // invalid: stop, leave any previous result untouched
    show(values, calculate(values));
  });

  // Clear a field's error as soon as the user edits it
  valueInput.addEventListener("input", function () { setError("value", ""); });
  qtyInput.addEventListener("input", function () { setError("quantity", ""); });
})();
