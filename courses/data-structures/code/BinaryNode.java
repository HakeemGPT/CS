/** A node of a binary tree: one item and up to two children. */
public class BinaryNode<T> {
    private T item;
    private BinaryNode<T> left;             // null if there is no left child
    private BinaryNode<T> right;            // null if there is no right child

    /** Makes a leaf: a node without children. */
    public BinaryNode(T item) {
        this(item, null, null);
    }

    /** Makes a node above two trees that already exist. Either may be null. */
    public BinaryNode(T item, BinaryNode<T> left, BinaryNode<T> right) {
        this.item = item;
        this.left = left;
        this.right = right;
    }

    public T getItem() {
        return item;
    }

    public BinaryNode<T> getLeft() {
        return left;
    }

    public BinaryNode<T> getRight() {
        return right;
    }

    public void setItem(T item) {
        this.item = item;
    }

    public void setLeft(BinaryNode<T> left) {
        this.left = left;
    }

    public void setRight(BinaryNode<T> right) {
        this.right = right;
    }

    public boolean isLeaf() {
        return left == null && right == null;
    }

    /** Returns the number of nodes in the tree below and including node.
        The empty tree, null, has 0. */
    public static <T> int size(BinaryNode<T> node) {
        if (node == null) {
            return 0;
        }
        return 1 + size(node.left) + size(node.right);
    }

    /** Returns the number of edges on the longest path down from node.
        The empty tree, null, has height -1. */
    public static <T> int height(BinaryNode<T> node) {
        if (node == null) {
            return -1;
        }
        return 1 + Math.max(height(node.left), height(node.right));
    }
}
