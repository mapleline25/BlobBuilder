// A builder for creating a blob object from a multi-dimensional iterable object based on a non-recursive iteration.
class BlobBuilder {
    
    // Async version
    static createBlobAsync(parts, options){
        return new Promise((resolve, reject) => {
            try{
                resolve(BlobBuilder.createBlob(parts, options));
            }
            catch(error){
                reject(error);
            }
        });
    }
    
    // Sync version
    static createBlob(parts, options){
        
        // if parts is not iterable, put it into a new array to create the final Blob
        if(!BlobBuilder.isIterable(parts)){
            return new Blob([parts], options);
        }

        const stack = new BlobBuilder.Stack();
        let blob = null;

        // parts is the initial element, push iterator to stack
        stack.pushIterator(parts[Symbol.iterator]());

        while(true){
            // check each element using current iterator
            const curr = stack.lastIterator.next();
            
            if(curr.done){
                // current iterator is resolved, pop current array from stack
                const array = stack.popArray();

                if(stack.isEmpty){
                    // there is no unresolved iterator, use the poped current array to create the final Blob, then leave the loop
                    blob = new Blob(array, options);
                    break;
                }
                else{
                    // there are still some unresolved iterators, put the poped array into a new Blob and add it into the new current array
                    stack.addToArray(new Blob(array, options));
                    continue;
                }
            }

            const element = curr.value;
            const pt = BlobBuilder.prototypeOf(element);

            if(!BlobBuilder.isIterable(element)
                || pt === String.prototype
                || element instanceof Blob
                || pt === ArrayBuffer.prototype
                || ArrayBuffer.isView(element) /* TypedArray */
                || pt === DataView.prototype){
                
                // current element is resolved, add to current array
                stack.addToArray(element);
            }
            else{
                // current element is iterable, push to stack for next new check
                stack.pushIterator(element[Symbol.iterator]());
            }
        }

        if(blob === null){
            throw new Error("fail to create Blob");
        }

        return blob;
    }

    // helper to check if the object implements Symbol.iterator
    static isIterable(obj){
        return typeof obj[Symbol.iterator] === "function";
    }

    // helper to get object prototype
    static prototypeOf(value){
        if(value === null) return null;
        if(value === undefined) return undefined;
        return Object.getPrototypeOf(value);
    }
    
    // a stack for storing input multi-dimensional iterable object and output multi-dimensional array
    static Stack = class {
        iterators = []; // unresolved iterators
        arrays = [];    // result arrays for the unresolved iterators
        last = -1;      // last position of stack
        lastIterator;
        lastArray;
        constructor(){}
        
        pushIterator(iterator){
            // when a new iterator is pushed to stack, create new result array
            this.lastIterator = iterator;
            this.lastArray = [];

            this.iterators.push(this.lastIterator);
            this.arrays.push(this.lastArray);
            this.last++;
        }
        
        popArray(){
            // pop the last result array, and pop the corresponding iterator
            if(this.last < 0){
                return undefined;
            }

            const array = this.arrays.pop();
            this.iterators.pop();
            this.last--;
            this.lastIterator = this.last < 0 ? undefined : this.iterators[this.last];
            this.lastArray = this.last < 0 ? undefined : this.arrays[this.last];
            return array;
        }
        
        addToArray(obj){
            // add a object into last result array
            if(this.last < 0){
                return;
            }

            this.lastArray.push(obj);
        }
        
        get isEmpty(){
            return this.last < 0;
        }
    }
}

export { BlobBuilder };
