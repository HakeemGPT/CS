import java.util.ArrayList;
import java.util.List;

/** Items kept in order in a binary search tree. No item is in it twice.
    The items must not be null. */
public class SearchTree<T extends Comparable<T>> {

    /** One place in the tree. Every item in the left tree is smaller than item,
        and every item in the right tree is larger. */
    private static class Node<T> {
        private T item;
        private Node<T> left;
        private Node<T> right;

        private Node(T item) {
            this.item = item;
        }
    }

    private Node<T> root = null;            // null: the tree is empty
    private int size = 0;

    public int size() {
        return size;
    }

    /** Returns whether item is in the tree. */
    public boolean contains(T item) {
        Node<T> node = root;
        while (node != null) {
            int order = item.compareTo(node.item);
            if (order == 0) {
                return true;
            }
            node = (order < 0) ? node.left : node.right;
        }
        return false;                       // we fell off the tree
    }

    /** Puts item into the tree and returns true.
        If it is there already, returns false and changes nothing. */
    public boolean add(T item) {
        Node<T> parent = null;              // the node above node
        Node<T> node = root;
        int order = 0;
        while (node != null) {
            order = item.compareTo(node.item);
            if (order == 0) {
                return false;
            }
            parent = node;
            node = (order < 0) ? node.left : node.right;
        }
        Node<T> added = new Node<>(item);
        if (parent == null) {               // the tree was empty
            root = added;
        } else if (order < 0) {
            parent.left = added;
        } else {
            parent.right = added;
        }
        size++;
        return true;
    }

    /** Takes item out and returns true. If it is not there, returns false. */
    public boolean remove(T item) {
        Node<T> parent = null;
        Node<T> node = root;
        while (node != null) {
            int order = item.compareTo(node.item);
            if (order == 0) {
                break;                      // found
            }
            parent = node;
            node = (order < 0) ? node.left : node.right;
        }
        if (node == null) {
            return false;
        }

        if (node.left != null && node.right != null) {      // two children
            Node<T> next = node.right;
            parent = node;
            while (next.left != null) {     // the smallest item on the right
                parent = next;
                next = next.left;
            }
            node.item = next.item;          // it takes the free place
            node = next;                    // and its old node must go
        }

        // Now node has at most one child, which moves up into its place.
        Node<T> child = (node.left != null) ? node.left : node.right;
        if (parent == null) {
            root = child;
        } else if (parent.left == node) {
            parent.left = child;
        } else {
            parent.right = child;
        }
        size--;
        return true;
    }

    /** Returns the height: -1 for the empty tree, 0 for a single node. */
    public int height() {
        return height(root);
    }

    private int height(Node<T> node) {
        if (node == null) {
            return -1;
        }
        return 1 + Math.max(height(node.left), height(node.right));
    }

    /** Returns all items, from the smallest to the largest. */
    public List<T> toList() {
        List<T> out = new ArrayList<>();
        addInorder(root, out);
        return out;
    }

    private void addInorder(Node<T> node, List<T> out) {
        if (node == null) {
            return;
        }
        addInorder(node.left, out);
        out.add(node.item);
        addInorder(node.right, out);
    }
}
