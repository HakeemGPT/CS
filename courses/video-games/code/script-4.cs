using UnityEngine;

// Build step 7: show the Jump animation whenever the ninja is off the ground.
public class script : MonoBehaviour
{
    private Rigidbody2D myRigidbody;
    private Animator myAnimator;

    [SerializeField]
    private float movementSpeed;

    private bool faceRight;

    [SerializeField]
    private Transform[] groundPoints;      // small empty objects under the feet
    [SerializeField]
    private float groundRadius;            // size of the check circle, for example 0.1
    [SerializeField]
    private LayerMask whatIsGround;        // set to the Ground layer
    [SerializeField]
    private bool airControl;               // can the player steer in the air?
    private bool isGrounded;
    private bool jump;
    [SerializeField]
    private float jumpForce;               // for example 600

    void Start()
    {
        faceRight = true;
        myRigidbody = GetComponent<Rigidbody2D>();
        myAnimator = GetComponent<Animator>();
    }

    // Update runs every frame: the right place to read key presses.
    void Update()
    {
        HandleInput();
    }

    void FixedUpdate()
    {
        float horizontal = Input.GetAxis("Horizontal");
        isGrounded = IsGrounded();
        HandleMovement(horizontal);
        Flip(horizontal);
        ResetValues();
    }

    private void HandleMovement(float horizontal)
    {
        if (isGrounded || airControl)
        {
            myRigidbody.linearVelocity = new Vector2(horizontal * movementSpeed, myRigidbody.linearVelocity.y);
        }
        if (isGrounded && jump)
        {
            isGrounded = false;
            myRigidbody.AddForce(new Vector2(0, jumpForce));
        }
        myAnimator.SetFloat("speed", Mathf.Abs(horizontal));
        // The "jump" parameter must exist in the Animator (type Bool).
        myAnimator.SetBool("jump", !isGrounded);
    }

    private void HandleInput()
    {
        if (Input.GetKeyDown(KeyCode.Space))
        {
            jump = true;
        }
    }

    private void Flip(float horizontal)
    {
        if (horizontal > 0 && !faceRight || horizontal < 0 && faceRight)
        {
            faceRight = !faceRight;
            Vector3 theScale = transform.localScale;
            theScale.x *= -1;
            transform.localScale = theScale;
        }
    }

    private void ResetValues()
    {
        jump = false;
    }

    // True if any ground point touches something on the Ground layer.
    private bool IsGrounded()
    {
        if (myRigidbody.linearVelocity.y <= 0)   // only when not moving up
        {
            foreach (Transform point in groundPoints)
            {
                Collider2D[] colliders = Physics2D.OverlapCircleAll(point.position, groundRadius, whatIsGround);
                for (int i = 0; i < colliders.Length; i++)
                {
                    if (colliders[i].gameObject != gameObject)
                    {
                        return true;
                    }
                }
            }
        }
        return false;
    }
}
