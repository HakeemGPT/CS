/** Uses two different bags through the same interface. */
public class WordBagDemo {

    /** Works with any bag: it knows only what WordBag promises. */
    public static void tryOut(WordBag bag) {
        String[] sold = {"tea", "milk", "tea", "bread", "tea", "milk"};
        for (String item : sold) {
            bag.add(item);
        }
        System.out.println("size " + bag.size() + ", tea " + bag.count("tea")
                + ", juice " + bag.count("juice"));
        System.out.println("remove milk: " + bag.remove("milk")
                + ", remove juice: " + bag.remove("juice"));
        System.out.println("size " + bag.size() + ", milk " + bag.count("milk"));
    }

    public static void main(String[] args) {
        System.out.println("ArrayWordBag");
        tryOut(new ArrayWordBag());
        System.out.println("CountingWordBag");
        tryOut(new CountingWordBag());
    }
}
