class SchemaService {
  constructor() {
    this.isAvailable = false;
  }
  
  async process(data) {
    throw new Error('SchemaService is not yet implemented. Coming in Phase 2.');
  }
}

module.exports = new SchemaService();
