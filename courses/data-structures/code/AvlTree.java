/** A set of elements in an AVL tree: a search tree that restores its balance after every change.
    Elements must not be null. An element that is already there is not added again. */
public class AvlTree<T extends Comparable<T>> {

    private static class Node<T> {
        private T item;
        private Node<T> left;
        private Node<T> right;
        private int height;                 // 0 for a new node, which is a leaf

        private Node(T item) {
            this.item = item;
        }
    }

    private Node<T> root = null;
    private int size = 0;

    public int size() {
        return size;
    }

    /** Returns the height of the tree; -1 if it is empty. */
    public int height() {
        return height(root);
    }

    /** Returns true if item is in the tree. */
    public boolean contains(T item) {
        Node<T> node = root;
        while (node != null) {
            int order = item.compareTo(node.item);
            if (order == 0) {
                return true;
            }
            node = (order < 0) ? node.left : node.right;
        }
        return false;
    }

    /** Adds item and returns true, or returns false if it was already there. */
    public boolean add(T item) {
        int before = size;
        root = add(root, item);
        return size > before;
    }

    /** Adds item to the subtree under node, and returns the root of the repaired subtree. */
    private Node<T> add(Node<T> node, T item) {
        if (node == null) {
            size++;
            return new Node<>(item);
        }
        int order = item.compareTo(node.item);
        if (order < 0) {
            node.left = add(node.left, item);
        } else if (order > 0) {
            node.right = add(node.right, item);
        } else {
            return node;                    // already there: nothing changes
        }
        return repair(node);
    }

    /** Removes item and returns true, or returns false if it was not there. */
    public boolean remove(T item) {
        int before = size;
        root = remove(root, item);
        return size < before;
    }

    /** Removes item from the subtree under node, and returns the root of the repaired subtree. */
    private Node<T> remove(Node<T> node, T item) {
        if (node == null) {
            return null;                    // not found
        }
        int order = item.compareTo(node.item);
        if (order < 0) {
            node.left = remove(node.left, item);
        } else if (order > 0) {
            node.right = remove(node.right, item);
        } else if (node.left == null) {     // no child, or only a right one
            size--;
            return node.right;
        } else if (node.right == null) {    // only a left child
            size--;
            return node.left;
        } else {                            // two children: the successor takes the place
            node.item = smallest(node.right);
            node.right = remove(node.right, node.item);
        }
        return repair(node);
    }

    private T smallest(Node<T> node) {
        while (node.left != null) {
            node = node.left;
        }
        return node.item;
    }

    // ----- balance -----

    private int height(Node<T> node) {
        return (node == null) ? -1 : node.height;
    }

    private int balance(Node<T> node) {
        return height(node.left) - height(node.right);
    }

    private void updateHeight(Node<T> node) {
        node.height = 1 + Math.max(height(node.left), height(node.right));
    }

    /** Restores the AVL rule at node. Both subtrees already obey it. */
    private Node<T> repair(Node<T> node) {
        updateHeight(node);
        if (balance(node) > 1) {                        // the left side is too tall
            if (balance(node.left) < 0) {
                node.left = rotateLeft(node.left);      // LR: turn it into LL first
            }
            return rotateRight(node);
        }
        if (balance(node) < -1) {                       // the right side is too tall
            if (balance(node.right) > 0) {
                node.right = rotateRight(node.right);   // RL: turn it into RR first
            }
            return rotateLeft(node);
        }
        return node;
    }

    private Node<T> rotateRight(Node<T> y) {
        Node<T> x = y.left;
        y.left = x.right;                   // the middle subtree changes its parent
        x.right = y;
        updateHeight(y);                    // y first, because it is now below x
        updateHeight(x);
        return x;
    }

    private Node<T> rotateLeft(Node<T> x) {
        Node<T> y = x.right;
        x.right = y.left;
        y.left = x;
        updateHeight(x);
        updateHeight(y);
        return y;
    }

    /** Shows the shape: each node, followed by its two subtrees in brackets; - means empty. */
    @Override
    public String toString() {
        return describe(root);
    }

    private String describe(Node<T> node) {
        if (node == null) {
            return "-";
        }
        if (node.left == null && node.right == null) {
            return node.item.toString();
        }
        return node.item + "(" + describe(node.left) + " " + describe(node.right) + ")";
    }
}
