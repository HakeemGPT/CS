/**
   Classic recursive methods: a range sum, concentric circles,
   Fibonacci numbers and the greatest common divisor.
*/
public class RecursiveMethods
{
   public static void main(String[] args)
   {
      int[] numbers = { 3, 7, 2, 9, 4, 6, 1 };
      System.out.println(rangeSum(numbers, 2, 5));

      circles(4, 5, 300);

      for (int i = 0; i < 10; i++)
         System.out.print(fib(i) + " ");
      System.out.println();

      System.out.println(gcd(49, 28));
   }

   public static int rangeSum(int[] array, int start, int end)
   {
      if (start > end)
         return 0;
      else
         return array[start] + rangeSum(array, start + 1, end);
   }

   public static void circles(int n, int topXY, int size)
   {
      if (n > 0)
      {
         System.out.println("Circle at (" + topXY + ", " + topXY
                            + "), size " + size);
         circles(n - 1, topXY + 15, size - 30);
      }
   }

   public static int fib(int n)
   {
      if (n == 0)
         return 0;
      else if (n == 1)
         return 1;
      else
         return fib(n - 1) + fib(n - 2);
   }

   public static int gcd(int x, int y)
   {
      if (x % y == 0)
         return y;
      else
         return gcd(y, x % y);
   }
}
