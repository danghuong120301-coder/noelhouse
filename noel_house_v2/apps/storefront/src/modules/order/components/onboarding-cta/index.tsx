"use client"

import { resetOnboardingState } from "@lib/data/onboarding"
import { Button, Container, Text } from "@modules/common/components/ui"

const OnboardingCta = ({ orderId }: { orderId: string }) => {
  return (
    <Container className="max-w-4xl h-full bg-ui-bg-subtle w-full">
      <div className="flex flex-col gap-y-4 center p-4 md:items-center">
        <Text className="text-ui-fg-base text-xl">
          Đơn hàng thử nghiệm của bạn đã được tạo thành công! 🎉
        </Text>
        <Text className="text-ui-fg-subtle text-small-regular">
          Bạn có thể hoàn thành việc thiết lập cửa hàng của mình trong phần admin.
        </Text>
        <Button
          className="w-fit"
          size="large"
          onClick={() => resetOnboardingState(orderId)}
        >
          Hoàn tất thiết lập
        </Button>
      </div>
    </Container>
  )
}

export default OnboardingCta
