/** A text that grows as you type, with undo and redo. */
public class UndoableText {
    private String text = "";
    private final SimpleStack<String> past = new ArrayStack<>();     // for undo
    private final SimpleStack<String> future = new ArrayStack<>();   // for redo

    /** Adds more at the end of the text. */
    public void type(String more) {
        past.push(text);
        text = text + more;
        while (!future.isEmpty()) {         // the undone changes no longer fit
            future.pop();
        }
    }

    /** Takes the last change back and returns true; returns false if there is none. */
    public boolean undo() {
        if (past.isEmpty()) {
            return false;
        }
        future.push(text);
        text = past.pop();
        return true;
    }

    /** Makes the last undone change again and returns true; returns false if there is none. */
    public boolean redo() {
        if (future.isEmpty()) {
            return false;
        }
        past.push(text);
        text = future.pop();
        return true;
    }

    public String getText() {
        return text;
    }

    public static void main(String[] args) {
        UndoableText letter = new UndoableText();
        letter.type("Dear");
        letter.type(" Lina");
        letter.type(" and Omar");
        System.out.println("Typed: " + letter.getText());
        letter.undo();
        letter.undo();
        System.out.println("After two undos: " + letter.getText());
        letter.redo();
        System.out.println("After a redo: " + letter.getText());
        letter.type(" and Dana");
        System.out.println("Typed again: " + letter.getText());
        System.out.println("Can redo: " + letter.redo());
    }
}
