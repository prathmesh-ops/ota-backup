import SignupComp from "@/components/common/signupComp";
import SeoHead from "@/constants/utils/seoSignup";
import { withPublic } from "@/utils/routeProtect";

function Signup({ campaign }: { campaign?: any }) {
  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;

  return (
    <>
      <SeoHead baseUrl={BaseUrl} campaignId={campaign} />
      <SignupComp />
    </>
  );
}

export const getServerSideProps = ({ query }: any) => {
  return {
    props: {
      campaign: query.campaign || null,
    },
  };
};

// Correctly wrap withPublic to handle props
//@ts-ignore
export default withPublic(Signup) as typeof Signup;
