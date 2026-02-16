
export function sellerItemLiveEmail(name: string, title: string) {
  return {
    subject: `Your listing is live: ${title}`,
    html: `<p>Hi ${name},</p><p>Your item <strong>${title}</strong> is now live on the marketplace.</p>`
  }
}

export function wishlistNewItemEmail(title: string) {
  return {
    subject: `New listing that matches your wishlist: ${title}`,
    html: `<p>A new item <strong>${title}</strong> just went live.</p>`
  }
}

export function bidAcceptedEmail(title: string) {
  return {
    subject: `Bid accepted for ${title}`,
    html: `<p>Your bid was accepted. Please complete payment within 1 hour.</p>`
  }
}
