/**
   The same kind of object written three ways:
   an anonymous inner class, and lambda expressions.
*/
public class LambdaDemo
{
   public static void main(String[] args)
   {
      int[] scores = { 45, 72, 90, 38, 65, 100 };

      NumberRule even = new NumberRule()        // Anonymous inner class
      {
         public boolean test(int n)
         {
            return n % 2 == 0;
         }
      };
      System.out.println(count(scores, even));

      NumberRule high = n -> n >= 70;           // Lambda expression
      System.out.println(count(scores, high));

      int limit = 40;                           // Effectively final
      System.out.println(count(scores, n -> n < limit));

      Combiner add = (a, b) -> a + b;
      Combiner larger = (a, b) -> {
         if (a > b)
            return a;
         return b;
      };
      System.out.println(reduce(scores, add));
      System.out.println(reduce(scores, larger));
   }

   /** Counts the values for which rule.test returns true. */
   public static int count(int[] values, NumberRule rule)
   {
      int c = 0;
      for (int v : values)
         if (rule.test(v))
            c++;
      return c;
   }

   /** Combines all the values, left to right. */
   public static int reduce(int[] values, Combiner c)
   {
      int result = values[0];
      for (int i = 1; i < values.length; i++)
         result = c.combine(result, values[i]);
      return result;
   }
}
