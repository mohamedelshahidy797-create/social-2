






export class ApplicationException extends Error {
    constructor(override message: string, public status: number,override cause?: unknown) {
        super()

        this.name= this.constructor.name
        Error.captureStackTrace(this , this.constructor)
    }
}



class Parent {
    constructor(public name: string) { }
}

class Child extends Parent {
    constructor(name: string) {
        super(name)
    }
}

const c = new Child("Ali")
console.log(c);