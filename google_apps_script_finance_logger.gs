/**
 * A.E.R.I.S. — Google Apps Script Companion for Neat Budget, Funding & Audit Sheets
 *
 * Add these cases inside your existing doPost(e) switch/if block in Google Apps Script
 * (the project deployed at TASKS_SCRIPT_URL) to automatically maintain 3 neat, styled tabs:
 *   1. "CEO_CFO_Edit_Log"      — Chronological audit log of every CEO & CFO edit
 *   2. "Budget_Ledger_Clean"   — Clean, formatted Budget Ledger
 *   3. "Funding_Ledger_Clean"  — Clean, formatted Member Funding Contributions table
 */

function handleFinanceAuditPost(e) {
  var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : '';
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  if (action === 'logFinanceAudit') {
    var sheet = ss.getSheetByName('CEO_CFO_Edit_Log');
    if (!sheet) {
      sheet = ss.insertSheet('CEO_CFO_Edit_Log');
      var headers = ['Timestamp', 'Tab', 'Action', 'Edited By', 'Role', 'Reg. No.', 'Item / Member', 'Previous Value', 'New Value', 'Notes'];
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length)
        .setFontWeight('bold')
        .setBackground('#1E3A8A')
        .setFontColor('#FFFFFF');
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      e.parameter.timestamp || new Date().toISOString(),
      e.parameter.tab || '',
      e.parameter.actionType || '',
      e.parameter.actorName || '',
      e.parameter.actorRole || '',
      e.parameter.actorReg || '',
      e.parameter.target || '',
      e.parameter.previousValue || '-',
      e.parameter.newValue || '-',
      e.parameter.notes || ''
    ]);
    sheet.autoResizeColumns(1, 10);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  }

  if (action === 'syncNeatFinanceWorkbook') {
    var budgetRows = JSON.parse(e.parameter.budgetRows || '[]');
    var fundingRows = JSON.parse(e.parameter.fundingRows || '[]');
    var updatedBy = e.parameter.updatedBy || 'CEO/CFO';
    var updatedAt = e.parameter.updatedAt || new Date().toISOString();

    // 1. Budget_Ledger_Clean
    var bSheet = ss.getSheetByName('Budget_Ledger_Clean') || ss.insertSheet('Budget_Ledger_Clean');
    bSheet.clear();
    var bHeaders = ['Date', 'Type', 'Source / Purpose', 'Amount (EGP)', 'Added By', 'Last Updated', 'Notes'];
    bSheet.appendRow(['A.E.R.I.S. BUDGET LEDGER', 'Last Updated By:', updatedBy, 'Timestamp:', updatedAt, '', '']);
    bSheet.appendRow(bHeaders);
    bSheet.getRange(1, 1, 1, 7).setFontWeight('bold').setBackground('#0F172A').setFontColor('#FFFFFF');
    bSheet.getRange(2, 1, 1, 7).setFontWeight('bold').setBackground('#1E3A8A').setFontColor('#FFFFFF');
    bSheet.setFrozenRows(2);
    if (budgetRows.length > 0) {
      var bValues = budgetRows.map(function(r) {
        return [r.date, r.type, r.purpose, Number(r.amount || 0), r.addedBy, r.updatedAt, r.notes];
      });
      bSheet.getRange(3, 1, bValues.length, 7).setValues(bValues);
    }
    bSheet.autoResizeColumns(1, 7);

    // 2. Funding_Ledger_Clean
    var fSheet = ss.getSheetByName('Funding_Ledger_Clean') || ss.insertSheet('Funding_Ledger_Clean');
    fSheet.clear();
    var fHeaders = ['Reg. No.', 'Member Name', 'Department', 'Agreed Target (EGP)', 'Paid (EGP)', 'Remaining Debt (EGP)', 'Status', 'Warnings'];
    fSheet.appendRow(['A.E.R.I.S. FUNDING CONTRIBUTIONS', 'Last Updated By:', updatedBy, 'Timestamp:', updatedAt, '', '', '']);
    fSheet.appendRow(fHeaders);
    fSheet.getRange(1, 1, 1, 8).setFontWeight('bold').setBackground('#0F172A').setFontColor('#FFFFFF');
    fSheet.getRange(2, 1, 1, 8).setFontWeight('bold').setBackground('#1E3A8A').setFontColor('#FFFFFF');
    fSheet.setFrozenRows(2);
    if (fundingRows.length > 0) {
      var fValues = fundingRows.map(function(r) {
        return [r.regNum, r.name, r.department, Number(r.agreedTarget || 0), Number(r.paid || 0), Number(r.remainingDebt || 0), r.status, Number(r.warnings || 0)];
      });
      fSheet.getRange(3, 1, fValues.length, 8).setValues(fValues);
    }
    fSheet.autoResizeColumns(1, 8);

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  }

  return null;
}
