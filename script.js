// ====================================================================
// MODAL & WHATSAPP BUTTON HANDLERS
// ====================================================================

const whatsappBtn = document.getElementById('whatsappBtn');
const appointmentModal = document.getElementById('appointmentModal');
const closeModal = document.getElementById('closeModal');

// Open modal when WhatsApp button is clicked
if (whatsappBtn) {
  whatsappBtn.addEventListener('click', (e) => {
    e.preventDefault();
    appointmentModal.classList.add('active');
  });
}

// Close modal when close button is clicked
if (closeModal) {
  closeModal.addEventListener('click', () => {
    appointmentModal.classList.remove('active');
  });
}

// Close modal when clicking on the overlay
if (appointmentModal) {
  appointmentModal.addEventListener('click', (e) => {
    if (e.target === appointmentModal) {
      appointmentModal.classList.remove('active');
    }
  });
}

// ====================================================================
// RAZORPAY PAYMENT INTEGRATION
// ====================================================================

const paymentBtn = document.getElementById('paymentBtn');
const DOCTOR_WHATSAPP = '919956991701'; // Doctor's WhatsApp number
const PAYMENT_AMOUNT = 19900; // Amount in paise (₹199.00)

/**
 * Initiates Razorpay payment process
 * Razorpay Test Key: rzp_test_*** (public key)
 * Amount: ₹199.00 INR
 * On success: Automatically opens WhatsApp with payment confirmation
 */
if (paymentBtn) {
  paymentBtn.addEventListener('click', initiateRazorpayPayment);
}

function initiateRazorpayPayment() {
  // Disable button during payment to prevent duplicate clicks
  paymentBtn.disabled = true;
  paymentBtn.textContent = 'Processing...';

  // Generate unique order ID for tracking
  const orderId = 'ORDER_' + Date.now();

  // Razorpay Options Configuration
  const options = {
    // Razorpay Test Mode Public Key
    // Replace with your actual public key from https://dashboard.razorpay.com
    key: 'rzp_test_SCWsLhgXMg6Xd7', // Test key for development
    
    // Payment amount in paise (₹199.00)
    amount: PAYMENT_AMOUNT,
    
    // Currency code (INR - Indian Rupees)
    currency: 'INR',
    
    // Unique order identifier
    order_id: orderId,
    
    // Payment description
    description: 'Consultation Appointment - Dr. Nidhi Singh',
    
    // Customer contact information (optional but recommended)
    prefill: {
      name: '',
      email: '',
      contact: ''
    },
    
    // Payment notes for backend reference
    notes: {
      appointment_type: 'consultation',
      doctor: '@the_doctor_sahiba',
      payment_for: 'appointment_booking'
    },
    
    // ====================================================================
    // SUCCESS HANDLER - Called when payment succeeds
    // ====================================================================
    handler: function(response) {
      const paymentId = response.razorpay_payment_id;
      
      console.log('✅ Payment successful!');
      console.log('Payment ID:', paymentId);
      
      // Show success message (optional - you can add a toast notification here)
      // alert('Payment successful! Redirecting to WhatsApp...');
      
      // Close the appointment modal
      appointmentModal.classList.remove('active');
      
      // Redirect to WhatsApp with pre-filled message including payment details
      redirectToWhatsAppAfterPayment(paymentId);
    },
    
    // ====================================================================
    // FAILURE/DISMISS HANDLER - Called when payment is cancelled or fails
    // ====================================================================
    modal: {
      ondismiss: function() {
        console.log('❌ Payment cancelled by user');
        
        // Re-enable payment button for retry
        paymentBtn.disabled = false;
        paymentBtn.textContent = 'Pay ₹199 & Chat on WhatsApp';
      }
    }
  };

  // Create Razorpay instance and open checkout form
  const razorpay = new Razorpay(options);
  
  // Handle payment errors
  razorpay.on('payment.failed', function(response) {
    console.error('❌ Payment failed:', response.error);
    
    // Re-enable button if payment fails
    paymentBtn.disabled = false;
    paymentBtn.textContent = 'Pay ₹199 & Chat on WhatsApp';
    
    // Show error message to user (optional)
    // alert('Payment failed. Please try again.');
  });

  // Open Razorpay Checkout form
  razorpay.open();
}

/**
 * Redirects user to WhatsApp after successful payment
 * Automatically opens WhatsApp chat with pre-filled message
 * 
 * @param {string} paymentId - Razorpay payment ID from successful transaction
 */
function redirectToWhatsAppAfterPayment(paymentId) {
  // Re-enable payment button for potential future use
  paymentBtn.disabled = false;
  paymentBtn.textContent = 'Pay ₹199 & Chat on WhatsApp';
  
  // Construct WhatsApp message with payment confirmation and ID
  const message = `Hello Dr. Nidhi! 👋\n\nI've successfully paid ₹199 for the consultation appointment.\n\nPayment ID: ${paymentId}\n\nPlease confirm my appointment slot. Thank you! 🙏`;
  
  // Encode message for URL
  const encodedMessage = encodeURIComponent(message);
  
  // WhatsApp API URL - opens chat with pre-filled message
  // Format: https://wa.me/{PHONE_NUMBER}?text={MESSAGE}
  const whatsappUrl = `https://wa.me/${DOCTOR_WHATSAPP}?text=${encodedMessage}`;
  
  console.log('🔗 Redirecting to WhatsApp...');
  
  // Open WhatsApp in new tab/window
  window.open(whatsappUrl, '_blank');
}
