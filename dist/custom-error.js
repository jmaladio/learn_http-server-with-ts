"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotFoundError = exports.Forbidden = exports.Unauthorized = exports.BadRequest = void 0;
class BadRequest extends Error {
    constructor(message) {
        super(message);
        this.name = "BadRequest";
    }
}
exports.BadRequest = BadRequest;
class Unauthorized extends Error {
    constructor(message) {
        super(message);
        this.name = "Unauthorized";
    }
}
exports.Unauthorized = Unauthorized;
class Forbidden extends Error {
    constructor(message) {
        super(message);
        this.name = "Forbidden";
    }
}
exports.Forbidden = Forbidden;
class NotFoundError extends Error {
    constructor(message) {
        super(message);
        this.name = "NotFoundError";
    }
}
exports.NotFoundError = NotFoundError;
