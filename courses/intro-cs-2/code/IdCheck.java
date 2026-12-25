/**
   Uses the Character class's static methods to
   check a student ID, capitalize a name and count digits.
*/
public class IdCheck
{
   public static void main(String[] args)
   {
      System.out.println(isValidId("AB12345"));
      System.out.println(isValidId("A123456"));
      System.out.println(isValidId("ab12345"));
      System.out.println(capitalize("lina ahmad"));
      System.out.println(countDigits("Room 104, Floor 2"));
   }

   /** An ID is valid if it is 2 uppercase letters followed by 5 digits. */
   public static boolean isValidId(String id)
   {
      if (id.length() != 7)
         return false;
      for (int i = 0; i < 2; i++)
         if (!Character.isUpperCase(id.charAt(i)))
            return false;
      for (int i = 2; i < 7; i++)
         if (!Character.isDigit(id.charAt(i)))
            return false;
      return true;
   }

   /** Returns a copy with the first letter of each word in uppercase. */
   public static String capitalize(String text)
   {
      String result = "";
      boolean startOfWord = true;
      for (int i = 0; i < text.length(); i++)
      {
         char ch = text.charAt(i);
         if (startOfWord)
            result += Character.toUpperCase(ch);
         else
            result += ch;
         startOfWord = Character.isWhitespace(ch);   // A space starts a new word
      }
      return result;
   }

   /** Returns how many digits text contains. */
   public static int countDigits(String text)
   {
      int count = 0;
      for (int i = 0; i < text.length(); i++)
         if (Character.isDigit(text.charAt(i)))
            count++;
      return count;
   }
}
