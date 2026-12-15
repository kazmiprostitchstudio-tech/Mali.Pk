export const formatPhoneNumber = (phone) => {
  // Remove all non-digit characters
  const cleaned = phone.replace(/[^\d]/g, '');
  // Handle Pakistani numbers (03XXXXXXXXX or 9XXXXXXXXX)
  if (cleaned.startsWith('03') && cleaned.length === 11) {
    return `92${cleaned.slice(1)}`;
  }
  if (cleaned.startsWith('92') && cleaned.length === 12) {
    return cleaned;
  }
  return cleaned;
};

export const getWhatsAppLink = (phoneNumber, role, name) => {
  const formattedNumber = formatPhoneNumber(phoneNumber);
  if (!formattedNumber) return null;

  // Role-specific greeting messages in Urdu/English
  const greetings = {
    gardener: `Assalam o Alaikum! I'm interested in your gardening services on Mali.pk. Could you please help me with...`,
    plantdoctor: `Assalam o Alaikum Doctor! I need your plant consultation services. My plant has...`,
    nurseryvendor: `Assalam o Alaikum! I'm interested in purchasing plants from your nursery on Mali.pk. Please help me with...`
  };

  const message = greetings[role] || `Assalam o Alaikum! I'm contacting you through Mali.pk.`;
  const encodedMessage = encodeURIComponent(message);

  return `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
};

export const openWhatsAppChat = (phoneNumber, role, name) => {
  const link = getWhatsAppLink(phoneNumber, role, name);
  if (link) {
    window.open(link, '_blank');
  }
};
