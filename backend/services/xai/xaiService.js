class XaiService {
  constructor() {
    this.isAvailable = false;
  }
  
  async process(data) {
    throw new Error('XaiService is not yet implemented. Coming in Phase 2.');
  }
}

module.exports = new XaiService();
