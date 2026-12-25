/** Builds a small guide of yes-or-no questions as a binary tree, and uses it. */
public class BinaryNodeDemo {

    /** Follows the answers down from the root: yes goes left, no goes right.
        Stops at a leaf, or when there are no more answers.
        Every question must have two children. */
    public static String advice(BinaryNode<String> root, boolean[] answers) {
        BinaryNode<String> node = root;
        int next = 0;
        while (!node.isLeaf() && next < answers.length) {
            node = answers[next] ? node.getLeft() : node.getRight();
            next++;
        }
        return node.getItem();
    }

    public static void main(String[] args) {
        BinaryNode<String> call = new BinaryNode<>("Call Hadi");
        BinaryNode<String> add = new BinaryNode<>("Add paper");
        BinaryNode<String> paper = new BinaryNode<>("Is there paper?", call, add);
        BinaryNode<String> press = new BinaryNode<>("Switch it on");
        BinaryNode<String> root = new BinaryNode<>("Is it on?", paper, press);

        System.out.println("Whole guide: size " + BinaryNode.size(root)
                + ", height " + BinaryNode.height(root));
        System.out.println("Below the paper question: size " + BinaryNode.size(paper)
                + ", height " + BinaryNode.height(paper));
        System.out.println("One leaf: size " + BinaryNode.size(press)
                + ", height " + BinaryNode.height(press));
        System.out.println("On, but no paper: "
                + advice(root, new boolean[] {true, false}));
    }
}
