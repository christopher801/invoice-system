const pool = require('../config/db');

async function generateInvoiceNumber() {
    const currentYear = new Date().getFullYear();
    const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
    
    // Get the last invoice number for this year-month
    const [rows] = await pool.query(
        'SELECT invoice_number FROM invoices WHERE invoice_number LIKE ? ORDER BY id DESC LIMIT 1',
        [`INV-${currentYear}${month}-%`]
    );
    
    let sequence = 1;
    if (rows.length > 0) {
        const lastNumber = rows[0].invoice_number;
        const lastSequence = parseInt(lastNumber.split('-')[2]);
        sequence = lastSequence + 1;
    }
    
    return `INV-${currentYear}${month}-${sequence.toString().padStart(4, '0')}`;
}

module.exports = generateInvoiceNumber;