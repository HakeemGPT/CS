import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;

/** Four ways to visit every node of a binary tree once, and two uses of them. */
public class TreeWalks {

    /** Node, left tree, right tree. Adds the items to out. */
    public static <T> void preorder(BinaryNode<T> node, List<T> out) {
        if (node == null) {
            return;
        }
        out.add(node.getItem());
        preorder(node.getLeft(), out);
        preorder(node.getRight(), out);
    }

    /** Left tree, node, right tree. */
    public static <T> void inorder(BinaryNode<T> node, List<T> out) {
        if (node == null) {
            return;
        }
        inorder(node.getLeft(), out);
        out.add(node.getItem());
        inorder(node.getRight(), out);
    }

    /** Left tree, right tree, node. */
    public static <T> void postorder(BinaryNode<T> node, List<T> out) {
        if (node == null) {
            return;
        }
        postorder(node.getLeft(), out);
        postorder(node.getRight(), out);
        out.add(node.getItem());
    }

    /** Level by level from the top, each level from left to right. */
    public static <T> List<T> levelOrder(BinaryNode<T> root) {
        List<T> out = new ArrayList<>();
        Queue<BinaryNode<T>> waiting = new ArrayDeque<>();
        if (root != null) {
            waiting.add(root);
        }
        while (!waiting.isEmpty()) {
            BinaryNode<T> node = waiting.remove();      // the one that waited longest
            out.add(node.getItem());
            if (node.getLeft() != null) {
                waiting.add(node.getLeft());
            }
            if (node.getRight() != null) {
                waiting.add(node.getRight());
            }
        }
        return out;
    }

    /** Prints one item per line, two spaces further in for each level (preorder). */
    public static <T> void printIndented(BinaryNode<T> node, int depth) {
        if (node == null) {
            return;
        }
        System.out.println("  ".repeat(depth) + node.getItem());
        printIndented(node.getLeft(), depth + 1);
        printIndented(node.getRight(), depth + 1);
    }

    /** Works out an expression tree (postorder). Leaves hold whole numbers,
        every other node holds + - * or / and has two children. */
    public static int evaluate(BinaryNode<String> node) {
        if (node.isLeaf()) {
            return Integer.parseInt(node.getItem());
        }
        int a = evaluate(node.getLeft());
        int b = evaluate(node.getRight());
        switch (node.getItem()) {
            case "+": return a + b;
            case "-": return a - b;
            case "*": return a * b;
            case "/": return a / b;
            default: throw new IllegalArgumentException("not an operator: " + node.getItem());
        }
    }

    /** A short name for new BinaryNode, so that a tree fits on a few lines. */
    private static BinaryNode<String> tree(String item, BinaryNode<String> left,
                                           BinaryNode<String> right) {
        return new BinaryNode<>(item, left, right);
    }

    private static BinaryNode<String> leaf(String item) {
        return new BinaryNode<>(item);
    }

    public static void main(String[] args) {
        BinaryNode<String> letters = tree("A",
                tree("B", leaf("D"), tree("E", leaf("G"), null)),
                tree("C", null, tree("F", leaf("H"), leaf("I"))));
        List<String> out = new ArrayList<>();
        preorder(letters, out);
        System.out.println("Preorder    " + out);
        out.clear();
        inorder(letters, out);
        System.out.println("Inorder     " + out);
        out.clear();
        postorder(letters, out);
        System.out.println("Postorder   " + out);
        System.out.println("Level order " + levelOrder(letters));

        BinaryNode<String> course = tree("Course",
                tree("Lists", leaf("Arrays"), leaf("Links")),
                tree("Trees", leaf("Walks"), leaf("Search")));
        printIndented(course, 0);

        BinaryNode<String> sum = tree("*",
                tree("-", leaf("8"), leaf("3")),
                tree("+", leaf("2"), leaf("4")));
        System.out.println("(8 - 3) * (2 + 4) = " + evaluate(sum));
    }
}
