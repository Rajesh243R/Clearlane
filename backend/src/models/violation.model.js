const violations = [];

const Violation = {
  async create(data) {
    const violation = {
      id: violations.length + 1,
      ...data,
      detectedAt: new Date(),
    };
    violations.push(violation);
    return violation;
  },

  find() {
    return {
      sort() {
        return Promise.resolve(
          [...violations].sort(
            (a, b) => new Date(b.detectedAt) - new Date(a.detectedAt),
          ),
        );
      },
    };
  },
};

export default Violation;
