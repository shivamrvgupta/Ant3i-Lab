// Sends the current invoice for an accepted booking request to the customer
// by email and WhatsApp. Used by the "Resend invoice" action.

const { renderInvoiceToPDF } = require('./pdfService');
const { sendBookingAcceptedEmail, sendWhatsAppBookingAccepted } = require('./emailService');

async function resendInvoice(request) {
  if (request.status !== 'accepted') {
    return { error: 'Only accepted requests can have their invoice resent.' };
  }
  const invoicePdfBuffer = await renderInvoiceToPDF(request.toObject ? request.toObject() : request);
  await Promise.all([
    sendBookingAcceptedEmail({
      to:            request.email,
      name:          request.name,
      requestNo:     request.requestNo,
      preferredDate: request.preferredDate,
      invoicePdfBuffer,
    }),
    sendWhatsAppBookingAccepted({
      phone:         request.phone,
      name:          request.name,
      requestNo:     request.requestNo,
      preferredDate: request.preferredDate,
      invoicePdfBuffer,
    }),
  ]);
  return {};
}

module.exports = { resendInvoice };
