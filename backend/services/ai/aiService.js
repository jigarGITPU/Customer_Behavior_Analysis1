class AiService {
  constructor() {
    this.isAvailable = false;
  }
  
  async process(data) {
    throw new Error('AiService is not yet implemented. Coming in Phase 2.');
  }
}

module.exports = new AiService();
