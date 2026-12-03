const ipRequests = new Map();

// Clean up memory every 10 minutes
setInterval(() => {
  ipRequests.clear();
}, 10 * 60 * 1000);

export function rateLimiter(limit = 10, windowMs = 60 * 1000) {
  return (req, res, next) => {
    const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    const now = Date.now();

    if (!ipRequests.has(ip)) {
      ipRequests.set(ip, []);
    }

    const requests = ipRequests.get(ip);
    // Filter requests in the current time window
    const activeRequests = requests.filter((time) => now - time < windowMs);
    
    if (activeRequests.length >= limit) {
      return res.status(429).json({
        success: false,
        message: "عذراً، تم إرسال الكثير من الطلبات من هذا العنوان. يرجى المحاولة مرة أخرى بعد دقيقة."
      });
    }

    activeRequests.push(now);
    ipRequests.set(ip, activeRequests);
    next();
  };
}
