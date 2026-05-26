# Meta Developer Account & WhatsApp Setup

To deploy the B2B Lead Intake system, you need to configure the Meta Cloud API. Here is the step-by-step guide to setting up your account so we can integrate it.

## 1. Create a Meta Developer Account
1. Go to [developers.facebook.com](https://developers.facebook.com/) and log in with your Facebook account.
2. Click **Get Started** or **My Apps**.
3. Register as a developer if you haven't already.

## 2. Create an App
1. Click the **Create App** button.
2. Select **Other** as the use case, then select **Business** as the app type.
3. Name your app (e.g., "B2B Lead Flow") and provide your contact email.
4. Do not attach a business portfolio yet (you can do this later). Click **Create App**.

## 3. Add the WhatsApp Product
1. Once your app is created, you will be on the Add Products page.
2. Scroll down to **WhatsApp** and click **Set Up**.
3. You will be redirected to the WhatsApp Quickstart page.

## 4. Get Sandbox Credentials
1. Under **WhatsApp > API Setup** in the left menu, you will see a temporary access token and a Test Phone Number.
2. Copy the **Temporary access token**. We need to add this to our backend `.env` file as `WHATSAPP_TOKEN`.
3. Copy the **Phone number ID**. We need this as `WHATSAPP_PHONE_NUMBER_ID`.

## 5. Opt-In Your Number (Sandbox Limitation)
Because this is a test environment, you can only send automated messages to numbers that have opted in.
1. On the same API Setup page, look for the "To" field dropdown under step 2.
2. Click "Manage phone number list" and add your personal WhatsApp number.
3. You will receive a verification code on WhatsApp. Enter it to verify.

## 6. Configure the Webhook (To receive replies)
1. Go to **WhatsApp > Configuration** in the left menu.
2. Under **Webhook**, click **Edit**.
3. For the **Callback URL**, you need an HTTPS endpoint. Since we are developing locally, we will use `ngrok` (e.g., `https://your-ngrok-url.ngrok-free.app/webhook`).
4. For the **Verify Token**, enter the token from our `.env` file (e.g., `my_secure_verify_token`).
5. Click **Verify and Save**.
6. After saving, click **Manage** under Webhook fields, and subscribe to **messages**.

Once this is complete, our application can both send outbound messages and receive inbound replies to trigger the LLM!
