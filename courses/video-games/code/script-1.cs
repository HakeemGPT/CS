using UnityEngine;

// Build step 4: move left and right, and turn to face the direction of movement.
// The class is called "script", as in the course videos. The file must be called script.cs.
public class script : MonoBehaviour
{
    private Rigidbody2D myRigidbody;   // the body that physics moves

    [SerializeField]
    private float movementSpeed;       // set in the Inspector, for example 5

    private bool faceRight;            // which way the character is facing

    // Start runs once, when the game begins.
    void Start()
    {
        faceRight = true;
        myRigidbody = GetComponent<Rigidbody2D>();
    }

    // FixedUpdate runs at a steady rate, in step with the physics engine.
    void FixedUpdate()
    {
        float horizontal = Input.GetAxis("Horizontal");   // -1 (left) to 1 (right)
        HandleMovement(horizontal);
        Flip(horizontal);
    }

    private void HandleMovement(float horizontal)
    {
        // Keep the vertical speed (falling) and set the horizontal speed.
        myRigidbody.linearVelocity = new Vector2(horizontal * movementSpeed, myRigidbody.linearVelocity.y);
    }

    private void Flip(float horizontal)
    {
        if (horizontal > 0 && !faceRight || horizontal < 0 && faceRight)
        {
            faceRight = !faceRight;
            Vector3 theScale = transform.localScale;
            theScale.x *= -1;                 // mirror the character
            transform.localScale = theScale;
        }
    }
}
