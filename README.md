# Blob Builder
BlobBuilder is a javascript class for creating a blob object from a multi-dimensional iterable object.

The class uses a non-recursive iteration to travel the input object to find all iterable sub-objects (such as array, string, etc.) and convert them to blobs, then finally create the result blob with a multi-dimensional blob structure.